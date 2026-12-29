import type { Answers, QuestionId } from '../types'
import { AREAS } from './law'

export interface Question {
  id: QuestionId
  /** With `several`, any number of options can be chosen, or none. */
  several?: boolean
  options: readonly string[]
}

export const QUESTIONS: readonly Question[] = [
  { id: 'scope', options: ['eu', 'outside', 'personal', 'research', 'defence'] },
  { id: 'role', options: ['deployer', 'provider', 'both'] },
  {
    id: 'practices',
    several: true,
    options: [
      'manipulation',
      'intimate',
      'social-scoring',
      'crime-prediction',
      'face-scraping',
      'emotions-at-work',
      'sensitive-biometrics',
      'live-identification',
    ],
  },
  {
    id: 'areas',
    several: true,
    options: [
      'employment',
      'credit',
      'education',
      'services',
      'infrastructure',
      'product',
      'sector-product',
      'identification',
      'emotions',
      'authorities',
    ],
  },
  { id: 'influence', options: ['decides', 'profiles', 'assists', 'unsure'] },
  {
    id: 'contact',
    several: true,
    options: ['talks', 'generates', 'deepfakes', 'informs-public'],
  },
]

/** Leaves out the questions that can no longer change the result. */
export function openQuestions(answers: Answers): Question[] {
  if (answers.scope && answers.scope !== 'eu') return QUESTIONS.slice(0, 1)
  if (answers.practices?.length) return QUESTIONS.slice(0, 3)
  const listed = answers.areas?.some((area) => AREAS[area].list === 'annex-iii')
  return QUESTIONS.filter(({ id }) => id !== 'influence' || listed)
}

export const isClassified = (answers: Answers): boolean =>
  openQuestions(answers).every(({ id }) => answers[id] !== undefined)
