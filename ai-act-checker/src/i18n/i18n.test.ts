import { describe, expect, it } from 'vitest'
import { ATTACKS, PROTECTIONS } from '../data/attacks'
import { QUESTIONS } from '../data/questions'
import { optionText, TRANSLATIONS } from '.'

const { en, el } = TRANSLATIONS

/** Every text with its path. A function counts as one text. */
function texts(value: unknown, path = ''): [string, unknown][] {
  if (typeof value !== 'object' || value === null) return [[path, value]]
  return Object.entries(value).flatMap(([key, child]) => texts(child, `${path}/${key}`))
}

describe('translations', () => {
  const english = texts(en.t)
  const greek = new Map(texts(el.t))

  it('have the same texts in both languages', () => {
    expect([...greek.keys()]).toEqual(english.map(([path]) => path))
  })

  it('are empty in both languages or in neither', () => {
    const different = english.filter(([path, text]) => (text === '') !== (greek.get(path) === ''))
    expect(different).toEqual([])
  })

  it('are written in Greek, apart from names', () => {
    const latin = [...greek].filter(([, text]) => typeof text === 'string' && text && !/[α-ωά-ώ]/i.test(text))
    expect(latin.map(([path]) => path)).toEqual(['/simulator/law', '/attacks/ask/kind'])
  })

  it('use the same numbers', () => {
    const numbers = (text: unknown) =>
      String(text).replace(/(\d)[.,](\d{3})/g, '$1$2').match(/\d+/g)?.sort().join() ?? ''
    const different = english.filter(
      ([path, text]) => typeof text === 'string' && numbers(text) !== numbers(greek.get(path)),
    )
    expect(different.map(([path]) => path)).toEqual([])
  })

  it.each([en, el])('have a title and a text for every option ($lang)', (translation) => {
    for (const { id, options } of QUESTIONS) {
      for (const option of options) {
        const { title, text } = optionText(translation, id, option)
        expect(title.length, `${id}/${option}`).toBeGreaterThan(3)
        expect(text.length, `${id}/${option}`).toBeGreaterThan(3)
      }
    }
  })

  it.each([en, el])('explain every rule and protection of the simulator ($lang)', ({ t }) => {
    for (const { act, iso } of ATTACKS) {
      for (const ref of [...act, ...iso]) expect(t.simulator.refs[ref], ref).toBeTruthy()
    }
    for (const id of PROTECTIONS) expect(t.protections[id].text).toBeTruthy()
  })
})
