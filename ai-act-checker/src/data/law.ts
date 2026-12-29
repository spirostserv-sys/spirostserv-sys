import type { Area, Language, Practice } from '../types'

// The dates and references come from the consolidated text of Regulation (EU) 2024/1689 of
// 27 July 2026, which includes the changes of Regulation (EU) 2026/1744. docs/legal-basis.md
// quotes the sentence behind each of them.
export const CONSOLIDATED = '2026-07-27'
export const CHECKED = '2026-12-29'
export const lawUrl = (lang: Language) =>
  `https://eur-lex.europa.eu/legal-content/${lang.toUpperCase()}/TXT/?uri=CELEX:02024R1689-20260727`

export const DATES = {
  /** Articles 4 and 5: Article 113, point (a). */
  prohibitions: '2025-02-02',
  /** Article 5(1), points (ba) and (bb): Article 113, point (a). */
  intimateImages: '2026-12-02',
  /** Article 50: Article 113, second paragraph. */
  transparency: '2026-08-02',
  /** Systems of Annex III: Article 113, point (c)(i). */
  highRisk: '2027-12-02',
  /** Systems in the products of Annex I: Article 113, point (c)(ii). */
  products: '2028-08-02',
}

export const PRACTICES: Record<Practice, string[]> = {
  manipulation: ['5(1)(a)', '5(1)(b)'],
  intimate: ['5(1)(ba)', '5(1)(bb)'],
  'social-scoring': ['5(1)(c)'],
  'crime-prediction': ['5(1)(d)'],
  'face-scraping': ['5(1)(e)'],
  'emotions-at-work': ['5(1)(f)'],
  'sensitive-biometrics': ['5(1)(g)'],
  'live-identification': ['5(1)(h)'],
}

/** `list` says which part of the law makes the area high risk. */
export const AREAS: Record<Area, { refs: string[]; list: 'annex-iii' | 'product' | 'sector' }> = {
  identification: { refs: ['Annex III(1)(a)'], list: 'annex-iii' },
  emotions: { refs: ['Annex III(1)(b)', 'Annex III(1)(c)'], list: 'annex-iii' },
  infrastructure: { refs: ['Annex III(2)'], list: 'annex-iii' },
  education: { refs: ['Annex III(3)'], list: 'annex-iii' },
  employment: { refs: ['Annex III(4)'], list: 'annex-iii' },
  credit: { refs: ['Annex III(5)(b)', 'Annex III(5)(c)'], list: 'annex-iii' },
  services: { refs: ['Annex III(5)(a)', 'Annex III(5)(d)'], list: 'annex-iii' },
  authorities: { refs: ['Annex III(6)', 'Annex III(7)', 'Annex III(8)'], list: 'annex-iii' },
  product: { refs: ['6(1)', 'Annex I'], list: 'product' },
  // For these products, Article 2(2) leaves the requirements to the laws of their own sector.
  'sector-product': { refs: ['6(1)', '2(2)', 'Annex I'], list: 'sector' },
}
