# Lab 01: Who is trying to get in?

**Question.** An SSH server writes down every login. Can a short script find a password attack in that
log, and tell a company what NIS2 expects from it next?

**Answer.** Yes for fast attacks, including the login that finally worked. No for slow attacks and for
attacks that come from many addresses. The numbers are below.

**New to logs?** The [interactive version](https://spiros-cybersecurity.vercel.app/?lang=en) plays this
attack step by step and needs no technical knowledge.

## Setup

A container runs a real OpenSSH server and a real log service. It has no network, so the attack can
only reach the container itself. Each address plays one computer:

| Address | Role | What it does |
| --- | --- | --- |
| 127.0.0.10 | Anna, employee | Logs in twice |
| 127.0.0.11 | Nikos, employee | Mistypes the password twice, then logs in |
| 127.0.0.66 | Attacker 1 | Tries nine passwords for `admin`. The last one works |
| 127.0.0.77 | Attacker 2 | Tries one password for eight accounts |
| 127.0.0.88 | Attacker 3 | Uses a user name that tries to blame Anna |

The recorded log is in [data/auth.log](data/auth.log), without any changes.

## Result

```text
27 logins read, 23 of them failed, 4 findings

HIGH    break-in  from 127.0.0.66
        accounts: 'admin'
        8 failures, 19:27:54 to 19:28:16, ATT&CK T1078 Valid Accounts

MEDIUM  guessing  from 127.0.0.66
        accounts: 'admin'
        8 failures, 19:27:54 to 19:28:15, ATT&CK T1110.001 Password Guessing

MEDIUM  spraying  from 127.0.0.77
        accounts: 'root', 'test', 'oracle', 'postgres', 'anna', 'backup', 'nikos', 'maria'
        8 failures, 19:28:18 to 19:28:41, ATT&CK T1110.003 Password Spraying

MEDIUM  guessing  from 127.0.0.88
        accounts: 'root from 127.0.0.10 port 22 ssh2'
        5 failures, 19:28:43 to 19:28:56, ATT&CK T1110.001 Password Guessing
```

All three attackers are found. Nikos and his two typing mistakes are not reported.

## How it works

[detect.py](detect.py) needs only Python. It looks at ten minutes at a time:

| Finding | Rule | MITRE ATT&CK |
| --- | --- | --- |
| Guessing | One address fails five times for the same account | [T1110.001](https://attack.mitre.org/techniques/T1110/001/) |
| Spraying | One address fails for five different accounts | [T1110.003](https://attack.mitre.org/techniques/T1110/003/) |
| Break-in | A login works from the same address, up to an hour after such an attack | [T1078](https://attack.mitre.org/techniques/T1078/) |

### The trap in the log

Attackers choose the user name, and it is copied into the log. Attacker 3 used
`root from 127.0.0.10 port 22 ssh2` as a name, which gives this line:

```text
Failed password for invalid user root from 127.0.0.10 port 22 ssh2 from 127.0.0.88 port 57855 ssh2
```

A script that takes the first address after *from* blames Anna. If it also blocks addresses, the
attacker has just locked her out. This detector reads each line up to its end and takes the last
address. A test makes sure that it stays that way.

## How good is it?

A low threshold finds more attacks and raises more false alarms. [tuning.py](tuning.py) measures this
with 20 invented weeks of an office: 40 people behind one public address, who mistype 6% of their
passwords, and 35% on the day after a password change.

| Threshold | False alarms per week: guessing | spraying | break-in | Guesses per hour that stay unnoticed |
| --- | --- | --- | --- | --- |
| 3 | 10.3 | 1.0 | 11.3 | 11 |
| 5 | 1.4 | 0.9 | 2.4 | 23 |
| 8 | 0.1 | 0.1 | 0.2 | 40 |
| 10 | 0.0 | 0.0 | 0.0 | 51 |

The false alarms are findings per week. The real office will have other numbers, but the direction is
the same.

- **Five is a compromise.** Ten would be quiet, but an attacker could try 51 passwords per hour without
  being seen.
- **The worst weakness is in the break-in column.** An employee who fails five times and then remembers
  the password looks exactly like a successful attack. The log alone cannot tell them apart. Someone has
  to call and ask.

### What it misses

- Slow guessing, with more than two and a half minutes between attempts.
- Guessing from many addresses, for example by a botnet.
- Stolen passwords and stolen keys that work the first time.

The first two are covered by tests, so this list cannot quietly become wrong.

## What to do when it finds a break-in

1. Save a copy of the logs before anything else, because an attacker can delete them.
2. Lock the account, end its sessions and block the address.
3. Look for what happened after the login: commands, new keys in `authorized_keys`, new accounts,
   outgoing connections.
4. Change the password everywhere it was used.
5. Decide whether the incident is significant, and start the NIS2 clock.

For step 5, `--report` writes an [incident draft](data/incident-draft.md). It fills in the facts from
the log and the deadlines of NIS2 Art. 23(4): 24 hours, 72 hours and one month. Everything that needs
judgement stays marked as **TO DECIDE**.

## How to prevent it

The same attack was repeated with `PasswordAuthentication no`. The server did not check a single password
any more ([log](data/auth-hardened.log)). It also locked out Anna and Nikos, who had no keys. So hand
out keys first, then switch passwords off.

Where passwords have to stay, multi-factor authentication and a tool such as Fail2ban help.

## Connection to the rules

| Rule | Topic |
| --- | --- |
| NIS2 Art. 21(2)(b) | Incident handling |
| NIS2 Art. 23(4) | Early warning, notification and final report |
| ISO/IEC 27001:2022 A.8.15, A.8.16 | Logging and monitoring |
| ISO/IEC 27001:2022 A.5.24, A.5.26 | Preparing for incidents and responding to them |

The [NIS2 & ISO 27001 Readiness Checker](https://github.com/spirostserv-sys/demo-test) asks companies
about the same controls, in its questions INC-1 and INC-2.

## Run it

You need Python 3.11 or newer.

```bash
python3 detect.py data/auth.log
python3 detect.py data/auth.log --report "2026-12-28T21:45+02:00"
python3 -m unittest
```

To record a new log, you also need Docker. This takes about a minute and a half:

```bash
docker build -t ssh-lab lab
docker run --rm --network none -v "$PWD/data:/out" ssh-lab
```

Never run `simulate.sh` outside the container. It creates users with weak passwords.

## Ideas for the next version

- A list of known office addresses, so that a forgetful colleague is not reported as a break-in.
- One finding for an account that is attacked from many addresses.
- A longer second window for slow attacks.

## How this was made

Drafted with [Claude Code](https://claude.com/claude-code), an AI coding tool. The log comes from a real
run of the lab. The technique names were checked against MITRE ATT&CK 20.2, and the deadlines against the
text of Directive (EU) 2022/2555. No security professional has reviewed it.
