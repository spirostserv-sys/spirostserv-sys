# Threat model

Last reviewed on 29 December 2026, for version 1.0.0. It covers the web app, its hosting and this
folder of the repository.

## What is worth protecting

The report shows which AI system a company uses, whether it breaks the law, and which protections are
missing. That is useful to an attacker, to a competitor and in a lawsuit. The second asset is trust in
the result: a wrong "minimal risk" can cost more than having no result.

## How data moves

```text
Browser                                                  Internet
+-------------------------------------------------+
|  Answers and name  ->  memory of this tab       |      Vercel serves static files only.
|                          |                      | <--- It sees the request (IP address, time,
|                          +->  report            |      browser), never an answer.
|                          +->  Markdown, JSON    |
|  Language and theme ->  localStorage            |
+-------------------------------------------------+
```

There is no backend, account, cookie or analytics, and no AI model runs in the app. The simulator shows
fixed texts. Data enters in two ways: the answers, and one text field for the name of the system.

## Threats and measures

| # | Threat | Measure | Where | Remaining risk |
| - | ------ | ------- | ----- | -------------- |
| 1 | **Script injection (XSS)** through the name of the system or the address | React escapes all text, and the code never sets raw HTML. The Content Security Policy allows only scripts from the site itself. From the address, the app accepts only `lang=en` and `lang=el` | `vercel.json`, `e2e/app.e2e.ts` | Low |
| 2 | **Injection into the exported text**: the name carries HTML or a link that becomes active where the Markdown is shown | Every special character in the name is escaped, and spaces and line breaks become one space | `src/lib/report.ts` | Low. The JSON file contains the name exactly as typed, so other software must escape it |
| 3 | **Data leaves the browser** through a hacked dependency | `connect-src 'self'`, `form-action 'none'` and `img-src 'self'` block requests to other sites. The browser tests fail on any foreign request | `vercel.json`, `e2e/fixtures.ts` | Low. A script could still open another address in the tab |
| 4 | **Shared computer**: the next person reads the answers | Answers are never stored. Closing or reloading the page deletes them. A test looks for leftovers in all browser storage | `src/App.tsx`, `src/lib/preferences.ts` | Low. Downloaded files and copied text stay on the computer and are not encrypted |
| 5 | **Hacked dependency or build** | Only React, an icon set and two fonts go into the app. A lockfile with checksums, `npm ci`, `npm audit` and CodeQL in CI, GitHub Actions pinned to commit hashes | `.github/` | Medium. A new malicious release can pass all of these checks |
| 6 | **Clickjacking**: the page is loaded inside another one | `frame-ancestors 'none'` and `X-Frame-Options: DENY` | `vercel.json` | Low |
| 7 | **Stolen GitHub or Vercel account** publishes a changed app | The code cannot prevent this. It needs two-factor authentication on both accounts | Account settings | **Depends on the owner** |
| 8 | **Wrong result**: a company trusts a level that is too low | A test runs through all 65,536 combinations of the last three questions. "Not sure" gives the careful answer. The reasons and articles are always shown, and an open essential step prevents "well prepared" | `src/lib/` | **Medium.** The answers are self-reported, and no lawyer has reviewed the rules |
| 9 | **Outdated law**: the dates changed in 2026 and can change again | All dates are in one file. The report names the version of the law and the day it was checked | `src/data/law.ts`, `docs/legal-basis.md` | **Medium.** Nobody is told automatically when the law changes |
| 10 | **The simulator teaches attackers** | It shows only well-known tricks from MITRE ATLAS and OWASP, with invented data and no real target | `src/data/attacks.ts` | Low |

## Accepted risks

- **A reload loses the answers.** This is the price of storing nothing. The six questions take a few
  minutes, and the report can be downloaded.
- **`style` attributes set by React.** They go through the browser's own interface for styles, which
  the policy allows. Inline `<style>` tags and `style="..."` in HTML stay blocked.
- **Request logs at the hosting provider.** Every web server sees the address of its visitors.

## When to review this again

After adding a backend, storage, a real AI model, a third-party script or an import, and at least twice
a year together with the law.
