"""Turns findings into a draft for the first steps of an incident report under NIS2 Art. 23.

The log can only fill in facts. Whether an incident is significant, and what it did to the business,
stays marked as TO DECIDE.
"""

from datetime import datetime, timedelta


def code(text: str) -> str:
    """Shows text from the log as it is, without letting it add Markdown or HTML to the report."""
    clean = "".join(char if char.isprintable() else "?" for char in text).replace("`", "'")
    return f"`{clean}`"


def moment(time: datetime) -> str:
    return time.strftime("%Y-%m-%d %H:%M %Z")


def incident_draft(findings, aware: datetime) -> str:
    broken_in = [finding for finding in findings if finding.rule == "break-in"]
    lines = [
        "# Incident draft",
        "",
        "Written by `detect.py` from an SSH log. A person has to check it and complete every line "
        "marked **TO DECIDE**. It is not a finished notification and not legal advice.",
        "",
        "## Summary",
        "",
    ]
    if broken_in:
        users = ", ".join(dict.fromkeys(code(user) for f in broken_in for user in f.users))
        lines.append(f"Someone logged in as {users} right after a password attack from the same "
                     "address. Treat the account as compromised.")
    elif findings:
        lines.append("The log shows a password attack. It shows no successful login by the attacker.")
    else:
        lines.append("The log shows no password attack.")

    lines += ["", "## What the log shows", "",
              "| Severity | Finding | Address | Accounts | Failures | From | To |",
              "| --- | --- | --- | --- | --- | --- | --- |"]
    for finding in findings:
        users = ", ".join(code(user).replace("|", "\\|") for user in finding.users)
        lines.append(f"| {finding.severity} | {finding.rule}, {finding.technique} | "
                     f"{code(finding.address)} | {users} | {finding.failures} | "
                     f"{moment(finding.first)} | {moment(finding.last)} |")

    lines += [
        "",
        "## Is it a significant incident? (Art. 23(3))",
        "",
        "- Severe disruption of services or financial loss, or capable of causing it: **TO DECIDE**",
        "- Considerable damage to other people or companies, or capable of it: **TO DECIDE**",
        "",
        "Only a significant incident has to be reported. If one of the answers is yes, the clock "
        "started when you became aware of it.",
        "",
        "## Deadlines (Art. 23(4))",
        "",
        f"You became aware on {moment(aware)}.",
        "",
        "| Step | At the latest | Content |",
        "| --- | --- | --- |",
        f"| Early warning | {moment(aware + timedelta(hours=24))} | Suspected unlawful or malicious "
        f"act: {'yes' if findings else '**TO DECIDE**'}. Cross-border impact: **TO DECIDE** |",
        f"| Incident notification | {moment(aware + timedelta(hours=72))} | Update, first assessment "
        "of severity and impact, indicators of compromise |",
        "| Final report | One month after the notification | Description, root cause, measures, "
        "cross-border impact |",
        "",
        "## Indicators of compromise",
        "",
        *(f"- {code(address)}" for address in dict.fromkeys(f.address for f in findings)),
        "",
        "## What this log cannot tell",
        "",
        "- What the attacker did after the login. Check commands, new keys in `authorized_keys`, new "
        "accounts and outgoing connections.",
        "- Whether the same password works on other systems.",
        "- Who is behind the address. It can be another victim.",
    ]
    return "\n".join(lines)
