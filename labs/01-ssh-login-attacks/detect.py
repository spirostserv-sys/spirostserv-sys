#!/usr/bin/env python3
"""Finds password attacks in the log of an SSH server.

    python3 detect.py data/auth.log
    python3 detect.py data/auth.log --report "2026-12-28T21:00+02:00"

Reads /var/log/auth.log with ISO timestamps, or `journalctl -u ssh -o short-iso`. It needs nothing
but Python 3.11 or newer.
"""

import argparse
import re
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime, timedelta
from pathlib import Path

from report import incident_draft

WINDOW = timedelta(minutes=10)
THRESHOLD = 5
# How long after an attack a successful login from the same address is still suspicious.
FOLLOW_UP = timedelta(hours=1)

LINE = re.compile(r"^(\S+) \S+ sshd(?:-session)?\[\d+\]: (.*)$")
# rsyslog can merge identical lines into one.
REPEATED = re.compile(r"^message repeated (\d+) times: \[ (.*)\]$")
# The user name is chosen by the attacker and may contain " from 10.0.0.1 port 22 ssh2". The pattern
# therefore reads up to the end of the line, and the greedy name leaves only the last address.
LOGIN = re.compile(
    r"^(Failed|Accepted) \S+ for (?:invalid user )?(.*) from (\S+) port \d+(?: ssh2)?(?:: .*)?$"
)


@dataclass(frozen=True)
class Login:
    time: datetime
    success: bool
    user: str
    address: str


@dataclass(frozen=True)
class Finding:
    severity: str
    rule: str
    technique: str
    address: str
    users: tuple[str, ...]
    failures: int
    first: datetime
    last: datetime


RULES = {
    "guessing": ("medium", "T1110.001 Password Guessing"),
    "spraying": ("medium", "T1110.003 Password Spraying"),
    "break-in": ("high", "T1078 Valid Accounts"),
}


def read_logins(lines) -> list[Login]:
    logins = []
    for line in lines:
        if not (match := LINE.match(line)):
            continue
        time, message = match.groups()
        count = 1
        if repeated := REPEATED.match(message):
            count, message = int(repeated[1]), repeated[2]
        if login := LOGIN.match(message):
            result, user, address = login.groups()
            entry = Login(datetime.fromisoformat(time), result == "Accepted", user, address)
            logins += [entry] * count
    return sorted(logins, key=lambda login: login.time)


def bursts(failures: list[Login], threshold: int, window: timedelta, key=None) -> list[Login]:
    """The failures that lie in a window with at least `threshold` of them.

    With `key`, a window counts different values of that key instead, such as different accounts.
    """
    found = []
    inside = Counter()
    start = taken = 0
    for end, login in enumerate(failures):
        inside[key(login) if key else end] += 1
        while login.time - failures[start].time > window:
            left = key(failures[start]) if key else start
            inside[left] -= 1
            if not inside[left]:
                del inside[left]
            start += 1
        if len(inside) >= threshold:
            found += failures[max(start, taken) : end + 1]
            taken = end + 1
    return found


def detect(logins: list[Login], threshold=THRESHOLD, window=WINDOW) -> list[Finding]:
    by_address = defaultdict(list)
    for login in logins:
        by_address[login.address].append(login)

    findings = []

    def add(rule, address, users, attack, last):
        severity, technique = RULES[rule]
        findings.append(Finding(severity, rule, technique, address, tuple(dict.fromkeys(users)),
                                len(attack), attack[0].time, last))

    for address, events in by_address.items():
        failures = [login for login in events if not login.success]
        by_user = defaultdict(list)
        for login in failures:
            by_user[login.user].append(login)

        attacks = []
        for user, own in by_user.items():
            if attack := bursts(own, threshold, window):
                add("guessing", address, [user], attack, attack[-1].time)
                attacks.append(attack)
        if attack := bursts(failures, threshold, window, key=lambda login: login.user):
            add("spraying", address, [login.user for login in attack], attack, attack[-1].time)
            attacks.append(attack)

        # A login that works, from an address that has just attacked, matters most.
        for attack in attacks:
            inside = [
                login for login in events
                if login.success and attack[0].time < login.time <= attack[-1].time + FOLLOW_UP
            ]
            if inside:
                add("break-in", address, [login.user for login in inside], attack, inside[-1].time)

    order = ["high", "medium"]
    return sorted(findings, key=lambda finding: (order.index(finding.severity), finding.first))


def printable(text: str) -> str:
    """User names come from outside, so control characters must not reach the terminal."""
    return "".join(char if char.isprintable() else "?" for char in text)


def main() -> int:
    parser = argparse.ArgumentParser(description="Finds password attacks in an SSH log.")
    parser.add_argument("log", type=Path)
    parser.add_argument("--threshold", type=int, default=THRESHOLD, metavar="N",
                        help="failures, or accounts, that count as an attack (default: %(default)s)")
    parser.add_argument("--window", type=int, default=10, metavar="MINUTES",
                        help="time they have to fall into (default: %(default)s)")
    parser.add_argument("--report", type=datetime.fromisoformat, metavar="TIME",
                        help="write an incident draft; TIME is when you became aware of it, "
                             "with a time zone, such as 2026-12-28T21:00+02:00")
    args = parser.parse_args()
    if args.report and args.report.tzinfo is None:
        parser.error("--report needs a time zone, such as 2026-12-28T21:00+02:00")

    lines = args.log.read_text(encoding="utf-8", errors="replace").splitlines()
    if not any(LINE.match(line) for line in lines):
        # Silence would look like good news.
        print("This is not an SSH log with ISO timestamps. Nothing was checked.", file=sys.stderr)
        return 2
    logins = read_logins(lines)
    findings = detect(logins, args.threshold, timedelta(minutes=args.window))
    if args.report:
        print(incident_draft(findings, args.report))
        return 0

    failed = sum(not login.success for login in logins)
    print(f"{len(logins)} logins read, {failed} of them failed, {len(findings)} findings\n")
    for finding in findings:
        users = ", ".join(repr(printable(user)) for user in finding.users)
        print(f"{finding.severity.upper():6}  {finding.rule:8}  from {finding.address}")
        print(f"        accounts: {users}")
        print(f"        {finding.failures} failures, {finding.first:%H:%M:%S} to "
              f"{finding.last:%H:%M:%S}, ATT&CK {finding.technique}\n")
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main())
