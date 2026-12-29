# Spiros · Cybersecurity portfolio

Someone tries to break into a server. Can you find out who?

[![Five computers log in to a server. Two employees get in. Three unknown computers fail again and again, and one of them gets in.](site/preview.png)](https://spiros-cybersecurity.vercel.app/?lang=en)

**[Watch the attack and find the attacker](https://spiros-cybersecurity.vercel.app/?lang=en)** ·
[Στα ελληνικά](https://spiros-cybersecurity.vercel.app/?lang=el)

It is a recording of a real attack on a closed test server. No technical knowledge needed.

## Projects

### [Who is trying to get in?](https://github.com/spirostserv-sys/spirostserv-sys/tree/main/labs/01-ssh-login-attacks)

A Python program that finds password attacks in the log of a server and drafts the first steps of an
incident report. The write-up shows
[how an attacker can blame a colleague](https://github.com/spirostserv-sys/spirostserv-sys/tree/main/labs/01-ssh-login-attacks#the-trap-in-the-log)
and [what the program misses](https://github.com/spirostserv-sys/spirostserv-sys/tree/main/labs/01-ssh-login-attacks#what-it-misses).

*Python, detection, MITRE ATT&CK, incident response*

### [EU AI Act & ISO/IEC 42001 Readiness Checker](https://github.com/spirostserv-sys/spirostserv-sys/tree/main/ai-act-checker)

[Open the app](https://eu-ai-act-readiness-checker.vercel.app/?lang=en). Six questions show which rules of
the EU's AI Act apply to an AI system, from when, and what to fix first. A simulator shows three attacks on
an AI assistant that no firewall sees. The
[legal basis](https://github.com/spirostserv-sys/spirostserv-sys/blob/main/ai-act-checker/docs/legal-basis.md)
quotes the law behind every rule, with the dates that changed in July 2026.

*AI governance, EU AI Act, ISO/IEC 42001, NIST AI RMF, prompt injection, data poisoning*

### [NIS2 & ISO 27001 Readiness Checker](https://github.com/spirostserv-sys/demo-test)

[Open the app](https://nis2-iso27001-readiness-checker.vercel.app/?lang=en). It shows a small company whether the EU's NIS2 rules are likely to apply to it, what is missing and what to
fix first. Its [threat model](https://github.com/spirostserv-sys/demo-test/blob/main/docs/threat-model.md)
explains how the app itself is protected.

*Governance, risk and compliance, NIS2, ISO 27001, Greek Law 5160/2024*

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
