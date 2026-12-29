import { describe, expect, it } from 'vitest'
import { DATES } from '../data/law'
import type { Answers, DutyId } from '../types'
import { dutiesFor } from './duties'

const duties = (changes: Partial<Answers>) =>
  dutiesFor({ scope: 'eu', role: 'deployer', practices: [], areas: [], contact: [], ...changes })
const ids = (changes: Partial<Answers>): DutyId[] => duties(changes).map(({ id }) => id)
const from = (changes: Partial<Answers>, id: DutyId) =>
  duties(changes).find((duty) => duty.id === id)?.from

describe('dates', () => {
  it('are those of the text that was changed in July 2026', () => {
    expect(DATES).toEqual({
      prohibitions: '2025-02-02',
      intimateImages: '2026-12-02',
      transparency: '2026-08-02',
      highRisk: '2027-12-02',
      products: '2028-08-02',
    })
  })

  it('differ between the areas of Annex III and the products of Annex I', () => {
    expect(from({ areas: ['employment'], influence: 'decides' }, 'oversight')).toBe('2027-12-02')
    expect(from({ areas: ['product'] }, 'oversight')).toBe('2028-08-02')
  })

  it('use the earlier one when a system is in both', () => {
    const both: Partial<Answers> = { areas: ['product', 'employment'], influence: 'decides' }
    expect(from(both, 'oversight')).toBe('2027-12-02')
    // A small supporting task leaves only the product.
    expect(from({ ...both, influence: 'assists' }, 'oversight')).toBe('2028-08-02')
  })

  it('use the later one for the prohibition that was added in 2026', () => {
    expect(from({ practices: ['intimate'] }, 'stop')).toBe('2026-12-02')
    expect(from({ practices: ['intimate', 'manipulation'] }, 'stop')).toBe('2025-02-02')
  })

  it('put the earliest duty first', () => {
    const dates = duties({ role: 'both', areas: ['credit'], influence: 'decides', contact: ['talks'] })
      .map((duty) => duty.from)
    expect(dates).toEqual([...dates].sort())
  })
})

describe('duties', () => {
  it('are none outside the AI Act', () => {
    expect(ids({ scope: 'personal' })).toEqual([])
  })

  it('leave only one thing to do with a prohibited practice', () => {
    expect(ids({ practices: ['social-scoring'], contact: ['talks'] })).toEqual(['stop'])
  })

  it('include AI literacy even for a system with minimal risk', () => {
    expect(ids({})).toEqual(['literacy'])
  })

  it('separate who makes a chatbot from who uses it', () => {
    const chatbot: Partial<Answers> = { contact: ['talks', 'generates'] }
    expect(ids({ ...chatbot, role: 'provider' })).toEqual(['literacy', 'tell-people', 'mark-output'])
    expect(ids({ ...chatbot, role: 'deployer' })).toEqual(['literacy', 'ask-supplier'])
    expect(ids({ ...chatbot, role: 'both' })).toEqual(['literacy', 'tell-people', 'mark-output'])
  })

  it('ask the user of a system, not its maker, to label deepfakes and public texts', () => {
    const contact: Answers['contact'] = ['deepfakes', 'informs-public']
    expect(ids({ contact })).toEqual(['literacy', 'label-deepfakes', 'label-texts'])
    expect(ids({ contact, role: 'provider' })).toEqual(['literacy'])
  })

  it('separate who makes a high-risk system from who uses it', () => {
    const hiring: Partial<Answers> = { areas: ['employment'], influence: 'decides' }
    expect(ids(hiring)).toEqual([
      'literacy',
      'oversight',
      'keep-logs',
      'tell-workers',
      'tell-affected',
      'public-body',
    ])
    expect(ids({ ...hiring, role: 'provider' })).toEqual([
      'literacy',
      'risk-and-data',
      'documentation',
      'security',
      'conformity',
      'after-sale',
    ])
    expect(ids({ ...hiring, role: 'both' })).toHaveLength(11)
  })

  it('ask every user of credit scoring for a fundamental rights impact assessment', () => {
    expect(ids({ areas: ['credit'], influence: 'decides' })).toContain('rights-assessment')
    expect(ids({ areas: ['services'], influence: 'decides' })).toContain('public-body')
    // Article 27(1) leaves out critical infrastructure.
    const infrastructure = ids({ areas: ['infrastructure'], influence: 'decides' })
    expect(infrastructure).not.toContain('rights-assessment')
    expect(infrastructure).not.toContain('public-body')
  })

  it('ask for registration only in the areas of Annex III', () => {
    const refs = (changes: Partial<Answers>) =>
      duties({ role: 'provider', ...changes }).find(({ id }) => id === 'conformity')?.refs
    expect(refs({ areas: ['education'], influence: 'decides' })).toContain('49')
    expect(refs({ areas: ['product'] })).not.toContain('49')
  })

  it('keep the transparency duties of a high-risk system', () => {
    const changes: Partial<Answers> = { areas: ['emotions'], influence: 'profiles', contact: ['deepfakes'] }
    expect(ids(changes)).toContain('inform-biometrics')
    expect(ids(changes)).toContain('label-deepfakes')
  })

  it('ask the maker to document the exception of Article 6(3)', () => {
    const exempt: Partial<Answers> = { areas: ['employment'], influence: 'assists' }
    expect(ids({ ...exempt, role: 'provider' })).toEqual(['literacy', 'document-exemption'])
    expect(ids(exempt)).toEqual(['literacy', 'ask-exemption'])
  })

  it('leave cars, aircraft and machinery to the laws of their own sector', () => {
    expect(ids({ areas: ['sector-product'], contact: ['talks'] })).toEqual(['sector-rules'])
    expect(ids({ areas: ['sector-product', 'employment'], influence: 'assists' })).toEqual(['sector-rules'])
    expect(ids({ areas: ['sector-product', 'employment'], influence: 'decides' })).toContain('oversight')
  })

  it('are marked when they are advice and not law', () => {
    const advice = duties({ contact: ['talks'], areas: ['credit'], influence: 'assists' })
      .filter(({ binding }) => !binding)
      .map(({ id }) => id)
    expect(advice).toEqual(['ask-supplier', 'ask-exemption'])
  })
})
