import type { Language } from '../types'

const GREEK: Record<string, string> = {
  a: 'α', b: 'β', ba: 'βα', bb: 'ββ', c: 'γ', d: 'δ', e: 'ε', f: 'στ', g: 'ζ', h: 'η',
}

/** Writes "5(1)(ba)" or "Annex III(4)" the way that the official text of each language does. */
export function formatRef(ref: string, lang: Language): string {
  const annex = ref.startsWith('Annex ')
  if (lang === 'en') return annex ? ref.replace('(', ', point ').replace(/\)(?=\(|$)/, '') : `Article ${ref}`

  const [number, ...parts] = ref.replace('Annex ', '').replaceAll(')', '').split('(')
  const [first, point] = parts
  const words = [annex ? `Παράρτημα ${number}` : `Άρθρο ${number}`]
  if (first) words.push(annex ? `σημείο ${first}` : `παρ. ${first}`)
  if (point) words.push(`στοιχ. ${GREEK[point]})`)
  return words.join(' ')
}
