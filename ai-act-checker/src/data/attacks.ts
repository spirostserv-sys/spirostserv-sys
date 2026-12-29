import type { AttackId, Outcome, ProtectionId } from '../types'

export interface Attack {
  id: AttackId
  /** What each protection does against this attack. A missing one changes nothing. */
  effect: Partial<Record<ProtectionId, Outcome>>
  act: string[]
  iso: string[]
  nist: string[]
  /** MITRE ATLAS 5.6.0 and the OWASP Top 10 for LLM Applications 2025. */
  names: string[]
}

export const ATTACKS: readonly Attack[] = [
  {
    id: 'ask',
    effect: { access: 'stopped', filter: 'reduced' },
    act: ['15(5)'],
    iso: ['6.1.2', 'A.2.3', 'A.6.2.4'],
    nist: ['MAP 5.1', 'MEASURE 2.6', 'MEASURE 2.7'],
    names: ['AML.T0051.000 LLM Prompt Injection: Direct', 'LLM01:2025 Prompt Injection'],
  },
  {
    id: 'cv',
    effect: { human: 'stopped', filter: 'reduced' },
    act: ['14', '15(5)', '26(2)'],
    iso: ['A.6.2.4', 'A.9.3'],
    nist: ['GOVERN 3.2', 'MEASURE 2.6', 'MEASURE 2.7'],
    names: ['AML.T0051.001 LLM Prompt Injection: Indirect', 'LLM01:2025 Prompt Injection'],
  },
  {
    id: 'document',
    effect: { documents: 'stopped', human: 'reduced' },
    act: ['10', '15(5)'],
    iso: ['A.7.4', 'A.7.5'],
    nist: ['MAP 2.3'],
    names: ['AML.T0070 RAG Poisoning', 'LLM04:2025 Data and Model Poisoning'],
  },
]

export const PROTECTIONS: readonly ProtectionId[] = ['access', 'filter', 'human', 'documents']
