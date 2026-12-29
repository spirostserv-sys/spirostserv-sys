import { expect, it } from 'vitest'
import { formatRef } from './refs'

it.each([
  ['4', 'Article 4', 'Άρθρο 4'],
  ['26(7)', 'Article 26(7)', 'Άρθρο 26 παρ. 7'],
  ['5(1)(ba)', 'Article 5(1)(ba)', 'Άρθρο 5 παρ. 1 στοιχ. βα)'],
  ['5(1)(f)', 'Article 5(1)(f)', 'Άρθρο 5 παρ. 1 στοιχ. στ)'],
  ['Annex I', 'Annex I', 'Παράρτημα I'],
  ['Annex III(4)', 'Annex III, point 4', 'Παράρτημα III σημείο 4'],
  ['Annex III(5)(b)', 'Annex III, point 5(b)', 'Παράρτημα III σημείο 5 στοιχ. β)'],
])('writes %s in both languages', (ref, en, el) => {
  expect(formatRef(ref, 'en')).toBe(en)
  expect(formatRef(ref, 'el')).toBe(el)
})
