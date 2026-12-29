import { describe, expect, it } from 'vitest'
import { CONTROLS } from '../data/controls'
import type { ControlId, Readiness, Status, Tier } from '../types'
import { actionPlan, isAssessed, readinessLevel, readinessScore } from './plan'

const all = (status: Status, changes: Readiness = {}): Readiness => ({
  ...(Object.fromEntries(CONTROLS.map(({ id }) => [id, status])) as Record<ControlId, Status>),
  ...changes,
})
const priority = (tier: Tier, id: ControlId, status: Status) =>
  actionPlan(tier, { [id]: status }).find(({ control }) => control.id === id)?.priority

describe('action plan', () => {
  it('puts first what is essential at this level and has not been started', () => {
    expect(priority('high', 'oversight', 'not-started')).toBe('first')
    expect(priority('high', 'oversight', 'in-progress')).toBe('next')
    expect(priority('minimal', 'oversight', 'not-started')).toBe('next')
    expect(priority('minimal', 'oversight', 'in-progress')).toBe('later')
  })

  it('leaves out what is finished, and treats no answer as not started', () => {
    expect(actionPlan('high', all('implemented'))).toEqual([])
    expect(actionPlan('high', {})).toHaveLength(CONTROLS.length)
    expect(actionPlan('high', {})).toEqual(actionPlan('high', all('not-started')))
  })

  it('is in order of priority', () => {
    const order = actionPlan('high', { risk: 'in-progress' }).map((step) => step.priority)
    expect(order).toEqual([...order].sort((a, b) => 'first next later'.indexOf(a) - 'first next later'.indexOf(b)))
  })
})

describe('readiness', () => {
  it('gives half of the points for work in progress', () => {
    expect(readinessScore({})).toBe(0)
    expect(readinessScore(all('in-progress'))).toBe(50)
    expect(readinessScore(all('implemented'))).toBe(100)
  })

  it('is never strong with an essential control still open', () => {
    const open = all('implemented', { oversight: 'in-progress' })
    expect(readinessScore(open)).toBe(96)
    expect(readinessLevel('high', open)).toBe('partial')
    expect(readinessLevel('minimal', open)).toBe('strong')
  })

  it('is never strong or partial with a prohibited practice', () => {
    expect(readinessLevel('prohibited', all('implemented'))).toBe('gaps')
  })

  it('knows when every statement has an answer', () => {
    expect(isAssessed(all('not-started'))).toBe(true)
    expect(isAssessed({ risk: 'implemented' })).toBe(false)
  })
})
