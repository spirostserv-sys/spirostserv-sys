# Incident draft

Written by `detect.py` from an SSH log. A person has to check it and complete every line marked **TO DECIDE**. It is not a finished notification and not legal advice.

## Summary

Someone logged in as `admin` right after a password attack from the same address. Treat the account as compromised.

## What the log shows

| Severity | Finding | Address | Accounts | Failures | From | To |
| --- | --- | --- | --- | --- | --- | --- |
| high | break-in, T1078 Valid Accounts | `127.0.0.66` | `admin` | 8 | 2026-12-28 19:27 UTC | 2026-12-28 19:28 UTC |
| medium | guessing, T1110.001 Password Guessing | `127.0.0.66` | `admin` | 8 | 2026-12-28 19:27 UTC | 2026-12-28 19:28 UTC |
| medium | spraying, T1110.003 Password Spraying | `127.0.0.77` | `root`, `test`, `oracle`, `postgres`, `anna`, `backup`, `nikos`, `maria` | 8 | 2026-12-28 19:28 UTC | 2026-12-28 19:28 UTC |
| medium | guessing, T1110.001 Password Guessing | `127.0.0.88` | `root from 127.0.0.10 port 22 ssh2` | 5 | 2026-12-28 19:28 UTC | 2026-12-28 19:28 UTC |

## Is it a significant incident? (Art. 23(3))

- Severe disruption of services or financial loss, or capable of causing it: **TO DECIDE**
- Considerable damage to other people or companies, or capable of it: **TO DECIDE**

Only a significant incident has to be reported. If one of the answers is yes, the clock started when you became aware of it.

## Deadlines (Art. 23(4))

You became aware on 2026-12-28 21:45 UTC+02:00.

| Step | At the latest | Content |
| --- | --- | --- |
| Early warning | 2026-12-29 21:45 UTC+02:00 | Suspected unlawful or malicious act: yes. Cross-border impact: **TO DECIDE** |
| Incident notification | 2026-12-31 21:45 UTC+02:00 | Update, first assessment of severity and impact, indicators of compromise |
| Final report | One month after the notification | Description, root cause, measures, cross-border impact |

## Indicators of compromise

- `127.0.0.66`
- `127.0.0.77`
- `127.0.0.88`

## What this log cannot tell

- What the attacker did after the login. Check commands, new keys in `authorized_keys`, new accounts and outgoing connections.
- Whether the same password works on other systems.
- Who is behind the address. It can be another victim.
