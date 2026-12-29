import io
import unittest
from contextlib import redirect_stderr, redirect_stdout
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import patch

import detect
import tuning
from export import export
from report import incident_draft

HERE = Path(__file__).parent
START = datetime(2027, 1, 4, 9, 0, tzinfo=timezone.utc)


def line(message, seconds=0, process="sshd", time_format=None):
    time = START + timedelta(seconds=seconds)
    stamp = time.strftime(time_format) if time_format else time.isoformat()
    return f"{stamp} server {process}[1]: {message}\n"


def failed(user, address, seconds=0):
    return detect.Login(START + timedelta(seconds=seconds), False, user, address)


def accepted(user, address, seconds=0):
    return detect.Login(START + timedelta(seconds=seconds), True, user, address)


def rules(logins, **options):
    return [finding.rule for finding in detect.detect(logins, **options)]


def run(*arguments):
    out, err = io.StringIO(), io.StringIO()
    with patch("sys.argv", ["detect.py", *map(str, arguments)]):
        with redirect_stdout(out), redirect_stderr(err):
            code = detect.main()
    return code, out.getvalue(), err.getvalue()


class RecordedLog(unittest.TestCase):
    """The log in data/ was recorded from a real SSH server. See lab/simulate.sh."""

    def setUp(self):
        with open(HERE / "data/auth.log", encoding="utf-8") as log:
            self.findings = detect.detect(detect.read_logins(log))

    def test_finds_every_attack_and_nothing_else(self):
        found = [(f.rule, f.address, f.failures) for f in self.findings]
        self.assertEqual(found, [
            ("break-in", "127.0.0.66", 8),
            ("guessing", "127.0.0.66", 8),
            ("spraying", "127.0.0.77", 8),
            ("guessing", "127.0.0.88", 5),
        ])

    def test_names_the_account_that_was_broken_into(self):
        self.assertEqual(self.findings[0].users, ("admin",))
        self.assertEqual(self.findings[0].severity, "high")

    def test_does_not_blame_the_address_in_a_forged_user_name(self):
        self.assertNotIn("127.0.0.10", [finding.address for finding in self.findings])

    def test_hardened_server_never_checks_a_password(self):
        code, out, _ = run(HERE / "data/auth-hardened.log")
        self.assertEqual(code, 0)
        self.assertIn("0 logins read", out)


class Reading(unittest.TestCase):
    def test_counts_merged_lines(self):
        text = "message repeated 3 times: [ Failed password for bob from 192.0.2.1 port 5 ssh2]"
        self.assertEqual(len(detect.read_logins([line(text)])), 3)

    def test_reads_other_versions_and_the_journal(self):
        logins = detect.read_logins([
            line("Failed password for bob from 2001:db8::1 port 5 ssh2", process="sshd-session"),
            line("Accepted publickey for bob from 192.0.2.1 port 5 ssh2: ED25519 SHA256:abc", 1),
            line("Failed password for bob from 192.0.2.1 port 5 ssh2", 2,
                 time_format="%Y-%m-%dT%H:%M:%S+0000"),
            line("Failed password for bob from 192.0.2.9 port 5 ssh2", 3, process="fake"),
        ])
        self.assertEqual([login.success for login in logins], [False, True, False])
        self.assertEqual(logins[0].address, "2001:db8::1")

    def test_a_wrong_file_is_an_error_and_not_good_news(self):
        code, out, err = run(HERE / "README.md")
        self.assertEqual((code, out), (2, ""))
        self.assertIn("Nothing was checked", err)


class Detecting(unittest.TestCase):
    def test_a_few_typing_mistakes_are_normal(self):
        logins = [failed("bob", "192.0.2.1", s) for s in range(4)] + [accepted("bob", "192.0.2.1", 9)]
        self.assertEqual(rules(logins), [])

    def test_only_counts_failures_close_to_each_other(self):
        old = [failed("bob", "192.0.2.1", -86400 * day) for day in range(9, 0, -1)]
        self.assertEqual(rules(old), [])
        attack = [failed("bob", "192.0.2.1", s) for s in range(6)]
        self.assertEqual(detect.detect(old + attack)[0].failures, 6)

    def test_a_much_later_login_is_not_a_break_in(self):
        attack = [failed("bob", "192.0.2.1", s) for s in range(6)]
        self.assertEqual(rules(attack + [accepted("bob", "192.0.2.1", 60)]), ["break-in", "guessing"])
        self.assertEqual(rules(attack + [accepted("bob", "192.0.2.1", 7200)]), ["guessing"])
        self.assertEqual(rules(attack + [accepted("bob", "192.0.2.2", 60)]), ["guessing"])


class KnownLimits(unittest.TestCase):
    """Attacks that this detector misses. The write-up names them, so they are tested too."""

    def test_misses_slow_guessing(self):
        self.assertEqual(rules([failed("bob", "192.0.2.1", 160 * n) for n in range(100)]), [])

    def test_misses_guessing_from_many_addresses(self):
        self.assertEqual(rules([failed("bob", f"192.0.2.{n}", n) for n in range(100)]), [])


class Report(unittest.TestCase):
    aware = START.replace(hour=12)

    def test_calculates_the_deadlines(self):
        text = incident_draft([], self.aware)
        self.assertIn("| Early warning | 2027-01-05 12:00 UTC |", text)
        self.assertIn("| Incident notification | 2027-01-07 12:00 UTC |", text)

    def test_leaves_the_legal_judgement_to_a_person(self):
        attack = [failed("bob", "192.0.2.1", s) for s in range(6)] + [accepted("bob", "192.0.2.1", 9)]
        text = incident_draft(detect.detect(attack), self.aware)
        self.assertIn("Someone logged in as `bob`", text)
        self.assertEqual(text.count("**TO DECIDE**"), 4)

    def test_a_user_name_cannot_change_the_report(self):
        name = "`</td>|<b>x\x1b[2J"
        findings = detect.detect([failed(name, "192.0.2.1", s) for s in range(6)])
        self.assertIn("| `'</td>\\|<b>x?[2J` |", incident_draft(findings, self.aware))

    def test_needs_a_time_zone(self):
        with self.assertRaises(SystemExit):
            run(HERE / "data/auth.log", "--report", "2027-01-04T12:00")


class WriteUp(unittest.TestCase):
    def test_shows_the_measured_table(self):
        self.assertIn(tuning.table(), (HERE / "README.md").read_text(encoding="utf-8"))

    def test_the_saved_draft_is_current(self):
        code, out, _ = run(HERE / "data/auth.log", "--report", "2026-12-28T21:45+02:00")
        self.assertEqual(code, 0)
        self.assertEqual(out, (HERE / "data/incident-draft.md").read_text(encoding="utf-8"))

    def test_the_web_page_shows_the_same_attack(self):
        page = HERE.parent.parent / "site/data.js"
        self.assertEqual(export(), page.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
