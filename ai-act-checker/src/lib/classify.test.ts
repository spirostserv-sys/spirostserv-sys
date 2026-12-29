import { describe, expect, it } from 'vitest'
import { AREAS, PRACTICES } from '../data/law'
import type { Answers, Area, Contact, Influence, Practice, Role, Tier } from '../types'
import { classify } from './classify'

/** An ordinary system that a company in the EU uses, with nothing special about it. */
const system = (changes: Partial<Answers> = {}): Answers => ({
  scope: 'eu',
  role: 'deployer',
  practices: [],
  areas: [],
  contact: [],
  ...changes,
})
const tier = (changes: Partial<Answers>): Tier => classify(system(changes)).tier
const refs = (changes: Partial<Answers>) => classify(system(changes)).reasons.flatMap((r) => r.refs)

describe('the four levels, with the examples that people ask about', () => {
  it.each<[string, Partial<Answers>, Tier]>([
    ['social scoring of citizens', { practices: ['social-scoring'] }, 'prohibited'],
    ['reading the emotions of employees', { practices: ['emotions-at-work'] }, 'prohibited'],
    ['a CV filter that scores applicants', { areas: ['employment'], influence: 'profiles' }, 'high'],
    ['credit scoring', { areas: ['credit'], influence: 'decides' }, 'high'],
    ['a safety part of a power grid', { areas: ['infrastructure'], influence: 'decides' }, 'high'],
    ['software in a medical device', { areas: ['product'] }, 'high'],
    ['a customer service chatbot', { contact: ['talks'] }, 'limited'],
    ['a generator of images', { contact: ['generates'] }, 'limited'],
    ['an internal spam filter', {}, 'minimal'],
  ])('%s', (_, changes, expected) => {
    expect(tier(changes)).toBe(expected)
  })
})

describe('prohibited practices (Article 5)', () => {
  it.each(Object.keys(PRACTICES) as Practice[])('%s is prohibited, whatever else is true', (practice) => {
    for (const role of ['deployer', 'provider', 'both'] as const) {
      const result = classify(
        system({ role, practices: [practice], areas: ['employment'], influence: 'assists', contact: ['talks'] }),
      )
      expect(result.tier).toBe('prohibited')
      expect(result.reasons.map(({ option }) => option)).toEqual([practice])
    }
  })

  it('names the two prohibitions that were added in 2026', () => {
    expect(refs({ practices: ['intimate'] })).toEqual(['5(1)(ba)', '5(1)(bb)'])
  })

  it('says that live identification has narrow exceptions', () => {
    expect(classify(system({ practices: ['live-identification'] })).remarks).toEqual(['live-exceptions'])
    expect(classify(system({ practices: ['social-scoring'] })).remarks).toEqual([])
  })

  it('warns when emotions are read at work or in education', () => {
    for (const area of ['employment', 'education'] as const) {
      const { tier, remarks } = classify(system({ areas: ['emotions', area], influence: 'profiles' }))
      expect(tier).toBe('high')
      expect(remarks).toContain('emotions-check')
    }
    expect(classify(system({ areas: ['emotions'], influence: 'profiles' })).remarks).not.toContain(
      'emotions-check',
    )
  })
})

describe('high risk (Article 6)', () => {
  const listed = (Object.keys(AREAS) as Area[]).filter((area) => AREAS[area].list === 'annex-iii')

  it.each(listed)('%s is high risk when it decides, profiles or nobody is sure', (area) => {
    for (const influence of ['decides', 'profiles', 'unsure'] as const) {
      expect(tier({ areas: [area], influence })).toBe('high')
    }
  })

  it('leaves out a small supporting task, but asks for the reasons to be written down', () => {
    const result = classify(system({ areas: ['employment'], influence: 'assists' }))
    expect(result.tier).toBe('minimal')
    expect(result.remarks).toContain('exempt')
  })

  it('never lets profiling use that exception', () => {
    expect(tier({ areas: ['employment'], influence: 'profiles' })).toBe('high')
  })

  it('does not give the exception to products of Annex I', () => {
    expect(tier({ areas: ['product'], influence: 'assists' })).toBe('high')
    const mixed = classify(system({ areas: ['product', 'employment'], influence: 'assists' }))
    expect(mixed.tier).toBe('high')
    expect(mixed.reasons.map(({ option }) => option)).toEqual(['product'])
  })

  it('stays careful when the influence is not known', () => {
    expect(classify(system({ areas: ['credit'], influence: 'unsure' })).remarks).toContain('cautious')
    expect(classify(system({ areas: ['credit'], influence: 'decides' })).remarks).not.toContain('cautious')
    // Without an answer, the exception is not assumed either.
    expect(tier({ areas: ['credit'] })).toBe('high')
  })

  it('tells a user of the system when it would become the provider', () => {
    const remarks = (role: Role) =>
      classify(system({ role, areas: ['employment'], influence: 'decides' })).remarks
    expect(remarks('deployer')).toContain('becomes-provider')
    expect(remarks('provider')).not.toContain('becomes-provider')
  })
})

describe('transparency (Article 50)', () => {
  it.each<[Contact, string]>([
    ['talks', '50(1)'],
    ['generates', '50(2)'],
    ['deepfakes', '50(4)'],
    ['informs-public', '50(4)'],
  ])('%s falls under Article %s', (contact, ref) => {
    expect(tier({ contact: [contact] })).toBe('limited')
    expect(refs({ contact: [contact] })).toEqual([ref])
  })

  it('does not disappear when the system is also high risk', () => {
    const result = classify(
      system({ areas: ['employment'], influence: 'decides', contact: ['talks'] }),
    )
    expect(result.tier).toBe('high')
    expect(result.remarks).toContain('also-transparent')
  })

  it('covers emotion recognition even as a small supporting task', () => {
    expect(tier({ areas: ['emotions'], influence: 'assists' })).toBe('limited')
    expect(refs({ areas: ['emotions'], influence: 'assists' })).toEqual(['50(3)'])
  })
})

describe('outside the AI Act (Article 2)', () => {
  it.each([
    ['outside', '2(1)'],
    ['personal', '2(10)'],
    ['research', '2(6)'],
    ['defence', '2(3)'],
  ] as const)('%s', (scope, ref) => {
    const result = classify({ scope })
    expect(result.tier).toBe('out-of-scope')
    expect(result.reasons[0].refs).toEqual([ref])
  })
})

describe('every combination of answers', () => {
  const subsets = <T,>(items: T[]): T[][] =>
    items.reduce<T[][]>((all, item) => [...all, ...all.map((set) => [...set, item])], [[]])

  it('gets the level that the rules give it, and at least one reason', () => {
    const contacts: Contact[] = ['talks', 'generates', 'deepfakes', 'informs-public']
    const influences: Influence[] = ['decides', 'profiles', 'assists', 'unsure']
    const count = { high: 0, limited: 0, minimal: 0 }
    const wrong: Answers[] = []

    for (const areas of subsets(Object.keys(AREAS) as Area[])) {
      for (const influence of influences) {
        for (const contact of subsets(contacts)) {
          const answers = system({ areas, influence, contact })
          const { tier, reasons } = classify(answers)
          const product = areas.includes('product') || areas.includes('sector-product')
          const listed = areas.some((area) => area !== 'product' && area !== 'sector-product')
          const expected =
            product || (listed && influence !== 'assists')
              ? 'high'
              : contact.length > 0 || areas.includes('emotions')
                ? 'limited'
                : 'minimal'
          if (tier !== expected || (tier === 'minimal') !== (reasons.length === 0)) wrong.push(answers)
          count[expected] += 1
        }
      }
    }
    expect(wrong).toEqual([])
    expect(count.high + count.limited + count.minimal).toBe(2 ** 10 * 4 * 2 ** 4)
    expect(Math.min(count.high, count.limited, count.minimal)).toBeGreaterThan(0)
  })
})
