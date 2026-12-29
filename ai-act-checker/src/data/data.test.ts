import { describe, expect, it } from 'vitest'
import { classify } from '../lib/classify'
import { isAssessed, readinessLevel } from '../lib/plan'
import { ATTACKS } from './attacks'
import { CONTROLS, GROUPS } from './controls'
import { CROSSWALK } from './crosswalk'
import { EXAMPLES } from './examples'
import { AREAS, PRACTICES } from './law'
import { isClassified, openQuestions, QUESTIONS } from './questions'

const options = (id: string) => [...QUESTIONS.find((question) => question.id === id)!.options].sort()

describe('references', () => {
  it.each([...CONTROLS, ...ATTACKS])('$id: every ISO reference stands in the NIST crosswalk', ({ iso, nist }) => {
    const allowed = nist.flatMap((row) => CROSSWALK[row] ?? [])
    expect(iso.filter((ref) => !allowed.includes(ref))).toEqual([])
    // And every NIST row is there for a reason.
    expect(nist.filter((row) => !CROSSWALK[row]?.some((ref) => iso.includes(ref)))).toEqual([])
  })

  it('leaves no row of the crosswalk unused', () => {
    const used = new Set([...CONTROLS, ...ATTACKS].flatMap(({ nist }) => nist))
    expect([...used].sort()).toEqual(Object.keys(CROSSWALK).sort())
  })
})

describe('questions', () => {
  it('offer exactly the practices and areas that the law knows', () => {
    expect(options('practices')).toEqual(Object.keys(PRACTICES).sort())
    expect(options('areas')).toEqual(Object.keys(AREAS).sort())
  })

  it('are five or six for an ordinary system', () => {
    expect(openQuestions({ scope: 'eu', areas: [] })).toHaveLength(5)
    expect(openQuestions({ scope: 'eu', areas: ['employment'] })).toHaveLength(6)
    expect(openQuestions({ scope: 'eu', areas: ['product'] })).toHaveLength(5)
  })

  it('stop as soon as the answer is clear', () => {
    expect(openQuestions({ scope: 'defence' })).toHaveLength(1)
    expect(openQuestions({ scope: 'eu', practices: ['manipulation'] })).toHaveLength(3)
  })

  it('tell "none of these" from "not answered yet"', () => {
    const answers = { scope: 'eu', role: 'both', practices: [], areas: [] } as const
    expect(isClassified({ ...answers, practices: [], areas: [] })).toBe(false)
    expect(isClassified({ ...answers, practices: [], areas: [], contact: [] })).toBe(true)
  })
})

describe('controls', () => {
  it('have a group that the page shows', () => {
    expect(new Set(CONTROLS.map(({ group }) => group))).toEqual(new Set(GROUPS))
  })
})

describe('examples', () => {
  it.each(EXAMPLES)('$id has the level that its card shows', ({ answers, tier, readiness }) => {
    expect(isClassified(answers)).toBe(true)
    expect(classify(answers).tier).toBe(tier)
    if (tier !== 'prohibited') expect(isAssessed(readiness)).toBe(true)
  })

  it('show all four levels, and both good and bad readiness', () => {
    expect(EXAMPLES.map(({ tier }) => tier)).toEqual(['prohibited', 'high', 'limited', 'minimal'])
    const levels = EXAMPLES.slice(1).map(({ tier, readiness }) => readinessLevel(tier, readiness))
    expect(levels).toEqual(['gaps', 'partial', 'strong'])
  })
})
