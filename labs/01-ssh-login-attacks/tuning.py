"""Measures how the threshold trades false alarms against missed attacks.

    python3 tuning.py

The office below is invented. Its numbers are assumptions, so the table shows the direction of the
trade-off and not the rates of a real company.
"""

import random
from datetime import datetime, timedelta, timezone

from detect import WINDOW, Login, detect

MONDAY = datetime(2027, 1, 4, tzinfo=timezone.utc)
PEOPLE = 40
LOGINS_PER_DAY = 6
MISTYPED = 0.06
OFFICE = "203.0.113.10"
ATTACKER = "198.51.100.7"


def office_week(seed: int) -> list[Login]:
    """Five days of 40 people who share one public address and sometimes mistype their password.

    On Wednesday everyone gets a new password. Until they get used to it, they fail far more often.
    """
    rng = random.Random(seed)
    logins = []
    for day in range(5):
        mistyped = 0.35 if day == 2 else MISTYPED
        for person in range(PEOPLE):
            for number in range(LOGINS_PER_DAY):
                # The first login is around 9:00, the others are spread over the day.
                minute = rng.gauss(540, 15) if number == 0 else rng.uniform(560, 1020)
                time = MONDAY + timedelta(days=day, minutes=minute)
                while rng.random() < mistyped:
                    logins.append(Login(time, False, f"user{person}", OFFICE))
                    time += timedelta(seconds=rng.uniform(4, 20))
                logins.append(Login(time, True, f"user{person}", OFFICE))
    return sorted(logins, key=lambda login: login.time)


def finds_guessing(threshold: int, pause: timedelta) -> bool:
    attack = [Login(MONDAY + pause * number, False, "admin", ATTACKER) for number in range(200)]
    return bool(detect(attack, threshold))


def slowest_found(threshold: int) -> int:
    """The longest pause between two guesses, in seconds, that still raises an alarm."""
    return max(s for s in range(5, 700, 5) if finds_guessing(threshold, timedelta(seconds=s)))


def table(weeks=20) -> str:
    data = [office_week(seed) for seed in range(weeks)]
    rows = [
        "| Threshold | False alarms per week: guessing | spraying | break-in | "
        "Guesses per hour that stay unnoticed |",
        "| --- | --- | --- | --- | --- |",
    ]
    for threshold in (3, 5, 8, 10):
        found = [finding.rule for week in data for finding in detect(week, threshold)]
        rates = " | ".join(
            f"{found.count(rule) / weeks:.1f}" for rule in ("guessing", "spraying", "break-in")
        )
        rows.append(f"| {threshold} | {rates} | {3600 // (slowest_found(threshold) + 5)} |")
    return "\n".join(rows)


if __name__ == "__main__":
    print(f"Window: {WINDOW.seconds // 60} minutes. Average of 20 invented weeks.\n")
    print(table())
