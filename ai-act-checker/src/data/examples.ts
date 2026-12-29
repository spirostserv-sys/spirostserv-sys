import type { Answers, Readiness, Tier } from '../types'

export interface Example {
  id: 'emotions' | 'cv' | 'chatbot' | 'spam'
  tier: Tier
  answers: Answers
  readiness: Readiness
}

/** One invented system for each level. */
export const EXAMPLES: readonly Example[] = [
  {
    id: 'emotions',
    tier: 'prohibited',
    answers: { scope: 'eu', role: 'deployer', practices: ['emotions-at-work'] },
    readiness: {},
  },
  {
    id: 'cv',
    tier: 'high',
    answers: {
      scope: 'eu',
      role: 'deployer',
      practices: [],
      areas: ['employment'],
      influence: 'profiles',
      contact: ['talks'],
    },
    readiness: {
      policy: 'implemented',
      roles: 'in-progress',
      training: 'in-progress',
      inventory: 'implemented',
      risk: 'not-started',
      impact: 'not-started',
      data: 'in-progress',
      testing: 'not-started',
      suppliers: 'in-progress',
      oversight: 'in-progress',
      monitoring: 'not-started',
      incidents: 'not-started',
    },
  },
  {
    id: 'chatbot',
    tier: 'limited',
    answers: {
      scope: 'eu',
      role: 'both',
      practices: [],
      areas: [],
      contact: ['talks', 'generates'],
    },
    readiness: {
      policy: 'in-progress',
      roles: 'implemented',
      training: 'not-started',
      inventory: 'implemented',
      risk: 'in-progress',
      impact: 'not-started',
      data: 'implemented',
      testing: 'in-progress',
      suppliers: 'implemented',
      oversight: 'implemented',
      monitoring: 'implemented',
      incidents: 'in-progress',
    },
  },
  {
    id: 'spam',
    tier: 'minimal',
    answers: { scope: 'eu', role: 'deployer', practices: [], areas: [], contact: [] },
    readiness: {
      policy: 'in-progress',
      roles: 'implemented',
      training: 'implemented',
      inventory: 'implemented',
      risk: 'implemented',
      impact: 'implemented',
      data: 'implemented',
      testing: 'implemented',
      suppliers: 'implemented',
      oversight: 'in-progress',
      monitoring: 'implemented',
      incidents: 'implemented',
    },
  },
]
