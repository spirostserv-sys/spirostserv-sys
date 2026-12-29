import { describe, expect, it } from 'vitest'
import { EXAMPLES } from '../data/examples'
import { TRANSLATIONS } from '../i18n'
import type { Answers, Readiness } from '../types'
import { createReport, escapeMarkdown, toJson, toMarkdown } from './report'

const { en, el } = TRANSLATIONS
const example = (id: string) => EXAMPLES.find((item) => item.id === id)!
const report = (answers: Answers, readiness: Readiness = {}, name = '', translation = en, today = '2026-12-29') =>
  createReport(name, answers, readiness, today, translation)

describe('report', () => {
  it('separates what applies now from what comes later', () => {
    const { legalDuties } = report(example('cv').answers)
    const inForce = Object.fromEntries(legalDuties.map((duty) => [duty.id, duty.inForce]))
    expect(inForce).toMatchObject({ literacy: true, 'ask-supplier': true, oversight: false })
    const later = report(example('cv').answers, {}, '', en, '2027-12-02').legalDuties
    expect(later.every((duty) => duty.inForce)).toBe(true)
  })

  it('has no readiness part when the use is prohibited or not covered', () => {
    for (const answers of [example('emotions').answers, { scope: 'personal' } as const]) {
      const { readiness, governancePlan } = report(answers)
      expect(readiness).toBeNull()
      expect(governancePlan).toEqual([])
    }
  })

  it('says how many statements have no answer', () => {
    expect(report(example('cv').answers, { risk: 'implemented' }).readiness?.unanswered).toBe(11)
  })
})

describe('Markdown', () => {
  it.each(EXAMPLES)('has every part for the example $id in both languages', ({ answers, readiness, tier }) => {
    for (const translation of [en, el]) {
      const { t } = translation
      const data = report(answers, readiness, 'Demo', translation)
      const text = toMarkdown(data, translation)
      expect(text).toContain(t.tiers[tier].name)
      expect(text).not.toMatch(/undefined|null|NaN|\[object/)
      for (const { title } of [...data.legalDuties, ...data.governancePlan]) expect(text).toContain(title)
      for (const limitation of t.report.limitations) expect(text).toContain(limitation)
      expect(text.includes(`## ${t.report.governance}`)).toBe(tier !== 'prohibited')
    }
  })

  it('keeps a typed name as plain text', () => {
    const name = '<img src=x onerror=alert(1)>\n# [Click](javascript:alert(1)) `code` https://evil.example'
    const text = toMarkdown(report(example('spam').answers, {}, name), en)
    expect(text).not.toContain('<img')
    expect(text).not.toContain('[Click](')
    expect(text).not.toContain('https://evil')
    expect(text).not.toMatch(/^# \[/m)
    expect(escapeMarkdown('Βοηθός 2')).toBe('Βοηθός 2')
  })
})

describe('JSON', () => {
  it('can be read back, with the typed name unchanged', () => {
    const name = 'CV "tool" </script>'
    const data = report(example('cv').answers, example('cv').readiness, name)
    expect(JSON.parse(toJson(data))).toEqual(data)
    expect(JSON.parse(toJson(data)).system).toBe(name)
  })
})
