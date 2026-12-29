# Where every rule comes from

The app uses the consolidated text of Regulation (EU) 2024/1689, the AI Act, of 27 July 2026
([English](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02024R1689-20260727),
[Greek](https://eur-lex.europa.eu/legal-content/EL/TXT/?uri=CELEX:02024R1689-20260727)). It was read
from the EU Publications Office on 29 December 2026. A consolidated text is a working aid. Only the
Official Journal is legally binding.

## Watch out for old dates

[Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj) changed the AI Act in July
2026. Many articles and slides still show the first version. These are the differences that matter
here:

| Subject | First version | Now |
| --- | --- | --- |
| High-risk systems of Annex III | 2 August 2026 | **2 December 2027** |
| High-risk systems in products of Annex I | 2 August 2027 | **2 August 2028** |
| Marking of AI content, for systems on the market before 2 August 2026 | 2 August 2026 | **2 December 2026** |
| Intimate images without consent and child sexual abuse material | Not in Article 5 | **Prohibited since 2 December 2026** |
| Machinery | Full rules of the AI Act | Rules of its own sector |
| AI literacy | "ensure, to their best extent, a sufficient level of AI literacy" | "support the development of AI literacy" |

## Dates

| Rule in the app | Text of the law | Article |
| --- | --- | --- |
| Prohibitions and AI literacy: 2 February 2025 | "Chapters I and II shall apply from 2 February 2025" | 113(a) |
| Intimate images: 2 December 2026 | "with the exception of Article 5(1), first subparagraph, points (ba) and (bb), and Article 5(1a) and (1b) which shall apply from 2 December 2026" | 113(a) |
| Transparency: 2 August 2026 | "It shall apply from 2 August 2026." | 113 |
| Annex III: 2 December 2027 | "2 December 2027 as regards AI systems classified as high-risk pursuant to Article 6(2) and Annex III" | 113(c)(i) |
| Annex I: 2 August 2028 | "2 August 2028 as regards AI systems classified as high-risk pursuant to Article 6(1) and Annex I" | 113(c)(ii) |
| Older high-risk systems | "only if, as from that date, those systems are subject to significant changes in their designs" | 111(2) |
| Public authorities: 2 August 2030 | "the providers and deployers of high-risk AI systems intended to be used by public authorities shall take the necessary steps to comply with the requirements and obligations laid down in this Regulation by 2 August 2030" | 111(2) |

## Risk levels

| Rule in the app | Text of the law | Article |
| --- | --- | --- |
| An area of Annex III is high risk | "AI systems referred to in Annex III shall be considered to be high-risk" | 6(2) |
| A small supporting task can be left out | "including by not materially influencing the outcome of decision making" | 6(3) |
| Profiling is never left out | "shall always be considered to be high-risk where the AI system performs profiling of natural persons" | 6(3) |
| The reasons must be written down | "shall document its assessment before that system is placed on the market or put into service" | 6(4) |
| Products count only with an outside check | "is required to undergo a third-party conformity assessment" | 6(1)(b) |
| Cars, aircraft, machinery and others follow their sector | "only Article 6(1), Article 60a and Articles 102 to 112 shall apply" | 2(2) |
| Transparency stays with a high-risk system | "Paragraphs 1 to 4 shall not affect the requirements and obligations set out in Chapter III" | 50(6) |

"Limited risk" and "minimal risk" are not terms of the law. They come from the
[risk levels that the European Commission uses](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)
to explain it.

## Duties

| Duty in the app | Text of the law | Article |
| --- | --- | --- |
| AI literacy | "shall take measures to support the development of AI literacy of their staff" | 4 |
| Tell people that they are talking to AI | "are informed that they are interacting with an AI system, unless this is obvious" | 50(1) |
| Mark the output | "marked in a machine-readable format and detectable as artificially generated or manipulated" | 50(2) |
| At the first contact at the latest | "at the latest at the time of the first interaction or exposure" | 50(5) |
| Human oversight by the user | "Deployers shall assign human oversight to natural persons who have the necessary competence, training and authority" | 26(2) |
| Keep logs for six months | "of at least six months, unless provided otherwise" | 26(6) |
| Tell the staff | "shall inform workers’ representatives and the affected workers" | 26(7) |
| Impact on rights | "deployers of high-risk AI systems referred to in points 5 (b) and (c) of Annex III, shall perform an assessment of the impact on fundamental rights" | 27(1) |
| Attacks on AI | "attacks trying to manipulate the training data set (data poisoning)" | 15(5) |
| Serious incidents | "not later than 15 days after the provider or, where applicable, the deployer, becomes aware of the serious incident" | 73(2) |
| Highest fines | "up to EUR 35 000 000 or, if the offender is an undertaking, up to 7 %" | 99(3) |
| Fines for small companies | "whichever thereof is lower" | 99(6) |

## ISO/IEC 42001 and NIST

ISO/IEC 42001:2023 is sold by ISO, and its text is not copied here. The statements of the readiness
check are written in our own words. Each link between an ISO control and a NIST subcategory comes from
[NIST's public crosswalk](https://airc.nist.gov/docs/NIST_AI_RMF_to_ISO_IEC_42001_Crosswalk.pdf), and
an automated test compares them (`src/data/data.test.ts`).

- **[VERIFY]** The crosswalk was made from the final draft (FDIS) of the standard. Compare the control
  numbers with the published standard before an audit.
- **[VERIFY]** The crosswalk writes the controls as B.x, after the guidance in Annex B. The app shows
  them as A.x, because Annex A holds the controls with the same numbers.
- ISO/IEC 42001 has no control that is called "human oversight" in this crosswalk. The app uses A.8.2
  and A.9.3, which NIST links to its subcategories about human oversight (GOVERN 3.2 and MAP 3.5).
- The links from a control to an article of the AI Act, and the choice of what comes first, are our own
  judgement.

## Attack names

The simulator uses the names of [MITRE ATLAS](https://atlas.mitre.org/) 5.6.0 and of the
[OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/). The false document is
called "data poisoning" there. Strictly, it is RAG poisoning: the attacker changes the documents that
the assistant searches, and not the data that the model was trained with.

## What to check regularly

- The Commission published a
  [draft of its guidelines on what counts as high risk](https://digital-strategy.ec.europa.eu/en/library/draft-commission-guidelines-classification-high-risk-ai-systems)
  in May 2026. No final version was found on 29 December 2026. **[VERIFY]** whether it is out and
  whether it changes an answer.
- The [Code of Practice on marking and labelling AI content](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content)
  is final since June 2026 and voluntary. The app points to it and does not repeat it.
- The Commission can change the conditions of the exception in Article 6(3), and Annex III itself.
- Greek law on the authorities and the fines for AI is not covered. **[VERIFY]** the current state.
