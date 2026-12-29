import type { Attack } from '../data/attacks'
import type { Outcome, ProtectionId } from '../types'

const ORDER: Outcome[] = ['succeeds', 'reduced', 'stopped']

/** The best result of the protections that are switched on. */
export function simulate({ effect }: Attack, active: readonly ProtectionId[]): Outcome {
  const results = active.map((id) => ORDER.indexOf(effect[id] ?? 'succeeds'))
  return ORDER[Math.max(0, ...results)]
}
