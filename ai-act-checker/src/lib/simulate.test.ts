import { describe, expect, it } from 'vitest'
import { ATTACKS, PROTECTIONS } from '../data/attacks'
import { simulate } from './simulate'

describe('attack simulator', () => {
  it.each(ATTACKS)('$id succeeds without protections and fails with all of them', (attack) => {
    expect(simulate(attack, [])).toBe('succeeds')
    expect(simulate(attack, PROTECTIONS)).toBe('stopped')
  })

  it('has no single protection that stops every attack', () => {
    for (const protection of PROTECTIONS) {
      expect(ATTACKS.some((attack) => simulate(attack, [protection]) !== 'stopped')).toBe(true)
    }
  })

  it('never says that a filter is enough', () => {
    for (const attack of ATTACKS) expect(simulate(attack, ['filter'])).not.toBe('stopped')
  })

  it('never makes an attack easier when a protection is added', () => {
    const order = ['succeeds', 'reduced', 'stopped']
    for (const attack of ATTACKS) {
      for (const protection of PROTECTIONS) {
        const before = PROTECTIONS.filter((id) => id !== protection)
        expect(order.indexOf(simulate(attack, PROTECTIONS))).toBeGreaterThanOrEqual(
          order.indexOf(simulate(attack, before)),
        )
      }
    }
  })
})
