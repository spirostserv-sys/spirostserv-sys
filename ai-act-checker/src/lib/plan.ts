import { CONTROLS, type Control } from '../data/controls'
import type { Level, Priority, Readiness, Tier } from '../types'

export interface Step {
  control: Control
  priority: Priority
}

const ORDER: Priority[] = ['first', 'next', 'later']

export const isAssessed = (readiness: Readiness): boolean =>
  CONTROLS.every(({ id }) => readiness[id] !== undefined)

/** Every control that is not finished. An unanswered one counts as not started. */
export function actionPlan(tier: Tier, readiness: Readiness): Step[] {
  return CONTROLS.flatMap((control): Step[] => {
    const status = readiness[control.id] ?? 'not-started'
    if (status === 'implemented') return []
    const points = Number(control.essential.includes(tier)) + Number(status === 'not-started')
    return [{ control, priority: ORDER[2 - points] }]
  }).sort((a, b) => ORDER.indexOf(a.priority) - ORDER.indexOf(b.priority))
}

/** Half of the points for a control that is in progress, out of 100. */
export function readinessScore(readiness: Readiness): number {
  const points = CONTROLS.map(({ id }) =>
    readiness[id] === 'implemented' ? 1 : readiness[id] === 'in-progress' ? 0.5 : 0,
  )
  return Math.round((100 * points.reduce<number>((sum, value) => sum + value, 0)) / CONTROLS.length)
}

/** A good average never hides an essential control that is still open, or a prohibited practice. */
export function readinessLevel(tier: Tier, readiness: Readiness): Level {
  const score = readinessScore(readiness)
  const essentialOpen = CONTROLS.some(
    ({ id, essential }) => essential.includes(tier) && readiness[id] !== 'implemented',
  )
  if (score >= 80 && !essentialOpen && tier !== 'prohibited') return 'strong'
  return score >= 40 && tier !== 'prohibited' ? 'partial' : 'gaps'
}
