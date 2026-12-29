# EU AI Act & ISO/IEC 42001 Readiness Checker

[![AI Act checker](https://github.com/spirostserv-sys/spirostserv-sys/actions/workflows/ai-act-checker.yml/badge.svg)](https://github.com/spirostserv-sys/spirostserv-sys/actions/workflows/ai-act-checker.yml)

Is your AI system allowed in the EU, and what must you do about it? Six plain questions lead to a risk
level, the rules with their dates, and a list of what to fix first. In English and Greek.

**[Open the app](https://eu-ai-act-readiness-checker.vercel.app/?lang=en)** and choose the example *CV
screening*. **[Στα ελληνικά](https://eu-ai-act-readiness-checker.vercel.app/?lang=el)**

> For learning and preparation. Not legal advice, not an audit, not a certificate.

![The result for a CV screening tool: high risk, because it is used for jobs and staff](docs/result.png)

## What it does

1. **Risk level.** Up to six questions sort one AI system into prohibited, high, limited or minimal
   risk, or outside the law. The result names the article behind it.
2. **Readiness.** Twelve statements show how well the company manages the system. They are linked to
   ISO/IEC 42001 and the NIST AI Risk Management Framework.
3. **Report.** First what the law asks, by date. Then what good management asks, by priority. It can be
   copied as text or downloaded as Markdown or JSON.
4. **Attack simulator.** Three attacks on a company's AI assistant: a sly question, hidden text in a CV
   and a false document. Switch protections on and see which attack they stop, why a firewall sees
   nothing, and which rules are about it.

![The simulator: an employee tricks the assistant into showing salaries](docs/simulator.png)

## Three things it gets right that are easy to get wrong

- **The dates changed.** In July 2026 the EU moved the rules for most high-risk systems from August 2026
  to **2 December 2027**. Many pages still show the old date.
  [All changes, with the text of the law](docs/legal-basis.md#watch-out-for-old-dates).
- **The levels overlap.** A high-risk chatbot must also tell people that it is AI. The app therefore
  works out the level and the duties separately.
- **A system that profiles people is never exempt.** The law lets small supporting tasks out of the
  high-risk rules, but not if they profile people.

## How it is checked

- The rules for the risk level run against **every combination of the last three questions, 65,536 in
  all**, and against named examples for each level and exception.
- Every link between ISO/IEC 42001 and NIST is compared with
  [NIST's public crosswalk](https://airc.nist.gov/docs/NIST_AI_RMF_to_ISO_IEC_42001_Crosswalk.pdf).
- Both languages must have the same texts and the same numbers.
- Browser tests go through every page in both languages and both themes. They check accessibility (WCAG
  2.2 AA, the part that can be automated), phones from 320 pixels, downloads, and that no data is sent or
  stored.

```bash
npm ci
npm test                         # rules, texts and export
npx playwright install chromium
npm run test:e2e                 # the finished site in a browser
npm run dev                      # local copy
```

## Privacy and security

There is no server that receives data, no account and no tracking. The answers stay in the memory of the
browser tab and are gone after a reload. Only the language and the theme are remembered. The
[threat model](THREAT_MODEL.md) lists ten threats, what is done about each one, and what remains.

## Limits

- It is a first orientation. The result rests on the visitor's own answers, and **no lawyer or auditor has
  reviewed the rules**.
- It does not cover the duties of companies that build large general-purpose models, importers and
  distributors, open-source systems, national law, or the GDPR.
- ISO/IEC 42001 is a paid standard. The control numbers come from NIST's crosswalk, which uses the final
  draft. **[VERIFY]** them with the published standard before an audit.
- The Commission's guidelines on what counts as high risk were still a draft in December 2026.
  [What else to check](docs/legal-basis.md#what-to-check-regularly).
- The score and the order of the steps are simple rules of this app, not of a standard. They are in
  [`src/lib/plan.ts`](src/lib/plan.ts).

## How it is built

React, TypeScript, Vite and Tailwind CSS. The law is kept apart from the pages:

```text
src/data/        the law with its dates, questions, controls, attacks, examples
src/lib/         the rules: risk level, duties, plan, simulator, export (with tests)
src/i18n/        all texts in English and Greek
src/components/  the pages
e2e/             browser tests
docs/            legal basis
```

This project was built with [Claude Code](https://claude.com/claude-code), an AI coding tool, which wrote
the code, the tests and the texts. The references were compared with the official text of the law, as
described in [the legal basis](docs/legal-basis.md).
