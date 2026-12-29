import type { ControlId, Tier } from '../types'

export type GroupId = 'people' | 'know' | 'build' | 'run'

export interface Control {
  id: ControlId
  group: GroupId
  /** Clauses and Annex A controls of ISO/IEC 42001:2023. */
  iso: string[]
  /** Subcategories of the NIST AI Risk Management Framework 1.0. */
  nist: string[]
  /** Articles of the AI Act on the same subject. */
  act: string[]
  /** Levels at which this control comes first. This is a judgement of this app, not of a standard. */
  essential: Tier[]
}

export const CONTROLS: readonly Control[] = [
  { id: 'policy', group: 'people', iso: ['5.2', 'A.2.2'], nist: ['GOVERN 1.2'], act: [], essential: [] },
  { id: 'roles', group: 'people', iso: ['5.3', 'A.3.2'], nist: ['GOVERN 2.1'], act: ['26(2)'], essential: ['high', 'limited'] },
  { id: 'training', group: 'people', iso: ['7.2', '7.3'], nist: ['GOVERN 2.1', 'GOVERN 2.2'], act: ['4'], essential: ['high', 'limited', 'minimal'] },
  { id: 'inventory', group: 'know', iso: ['A.4.2'], nist: ['GOVERN 1.6'], act: [], essential: ['limited', 'minimal'] },
  { id: 'risk', group: 'know', iso: ['6.1.2', '8.2'], nist: ['MAP 5.1', 'MANAGE 1.2', 'MEASURE 2.6'], act: ['9'], essential: ['high'] },
  { id: 'impact', group: 'know', iso: ['6.1.4', 'A.5.2', 'A.5.4'], nist: ['MAP 1.1'], act: ['27'], essential: ['high'] },
  { id: 'data', group: 'build', iso: ['A.7.4', 'A.7.5'], nist: ['MAP 2.3'], act: ['10', '26(4)'], essential: ['high'] },
  { id: 'testing', group: 'build', iso: ['A.6.2.4', 'A.9.3'], nist: ['MEASURE 2.6', 'MEASURE 2.7'], act: ['15'], essential: ['high', 'limited'] },
  { id: 'suppliers', group: 'build', iso: ['A.10.2', 'A.10.3'], nist: ['GOVERN 6.1'], act: ['25(4)'], essential: [] },
  { id: 'oversight', group: 'run', iso: ['A.8.2', 'A.9.3'], nist: ['GOVERN 3.2', 'MAP 3.5'], act: ['14', '26(2)'], essential: ['high'] },
  { id: 'monitoring', group: 'run', iso: ['A.6.2.6', 'A.6.2.8'], nist: ['MEASURE 2.4'], act: ['12', '26(5)', '26(6)'], essential: ['high'] },
  { id: 'incidents', group: 'run', iso: ['10.2', 'A.8.4'], nist: ['GOVERN 4.3', 'MANAGE 2.3'], act: ['26(5)', '73'], essential: ['high'] },
]

export const GROUPS: readonly GroupId[] = ['people', 'know', 'build', 'run']
export const STATUSES = ['not-started', 'in-progress', 'implemented'] as const
