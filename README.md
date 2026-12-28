# Spiros · Cybersecurity portfolio

Security has two sides: the rules a company has to follow, and the attacks it has to survive. This
portfolio has projects from both.

## Projects

| Project | What it does | Topics |
| --- | --- | --- |
| **[NIS2 & ISO 27001 Readiness Checker](https://github.com/spirostserv-sys/demo-test)** · [live app](https://nis2-iso27001-readiness-checker.vercel.app/?lang=en) | Shows a small company whether NIS2 is likely to apply to it, what is missing, and what to fix first. In English and Greek | Governance, risk and compliance, NIS2, ISO 27001, Greek Law 5160/2024 |
| **[Who is trying to get in?](https://github.com/spirostserv-sys/spirostserv-sys/tree/main/labs/01-ssh-login-attacks)** | Attacks an SSH server in a closed lab, finds the attack in its log, and drafts the first steps of a NIS2 incident report | Detection, Python, MITRE ATT&CK, incident response |

## What to look at first

- **Five minutes:** open the [live app](https://nis2-iso27001-readiness-checker.vercel.app/?lang=en) and
  choose *Load demo company*.
- **Ten minutes:** read
  [the trap in the log](https://github.com/spirostserv-sys/spirostserv-sys/tree/main/labs/01-ssh-login-attacks#the-trap-in-the-log).
  An attacker writes a colleague's address into the log to get them blocked.
- **For the critical reader:** the
  [threat model](https://github.com/spirostserv-sys/demo-test/blob/main/docs/threat-model.md) of the app and
  [what the detector misses](https://github.com/spirostserv-sys/spirostserv-sys/tree/main/labs/01-ssh-login-attacks#what-it-misses).

## How the work is done

- **Results are measured.** Every project has automated tests, and its write-up says what does not work.
- **AI is named.** Most of the code and text so far was written by
  [Claude Code](https://claude.com/claude-code), an AI coding tool. Each project says how it was made and
  how it was checked. Work done without AI will say so too.
- **Only allowed targets.** Labs run in closed containers. Nothing here was tested on a system that
  belongs to someone else.

New labs follow [one template](https://github.com/spirostserv-sys/spirostserv-sys/blob/main/labs/TEMPLATE.md).

## Contact

[Open an issue](https://github.com/spirostserv-sys/spirostserv-sys/issues). Corrections are very welcome.
