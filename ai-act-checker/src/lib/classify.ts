import { AREAS, PRACTICES } from '../data/law'
import type { Answers, Classification, Reason, Remark } from '../types'

const TRANSPARENCY = {
  talks: '50(1)',
  generates: '50(2)',
  deepfakes: '50(4)',
  'informs-public': '50(4)',
}

const SCOPE = {
  eu: '2(1)',
  outside: '2(1)',
  personal: '2(10)',
  research: '2(6)',
  defence: '2(3)',
}

/** Is it an area of Annex III, and does the exception of Article 6(3) not apply? */
export function isListedHighRisk({ areas = [], influence }: Answers): boolean {
  return influence !== 'assists' && areas.some((area) => AREAS[area].list === 'annex-iii')
}

/**
 * Finds the strictest level of the AI Act that fits. The levels are not exclusive: a high-risk
 * system can also owe transparency, so the duties are worked out separately in duties.ts.
 */
export function classify(answers: Answers): Classification {
  const { scope = 'eu', role, practices = [], areas = [], influence, contact = [] } = answers

  if (scope !== 'eu') {
    const reason: Reason = { question: 'scope', option: scope, refs: [SCOPE[scope]] }
    return { tier: 'out-of-scope', reasons: [reason], remarks: [] }
  }

  if (practices.length > 0) {
    return {
      tier: 'prohibited',
      reasons: practices.map((option) => ({
        question: 'practices',
        option,
        refs: PRACTICES[option],
      })),
      remarks: practices.includes('live-identification') ? ['live-exceptions'] : [],
    }
  }

  const listed = areas.filter((area) => AREAS[area].list === 'annex-iii')
  const exempt = listed.length > 0 && influence === 'assists'
  const highRisk = areas.filter((area) => !exempt || AREAS[area].list !== 'annex-iii')

  const remarks: Remark[] = []
  const atWork = areas.includes('employment') || areas.includes('education')
  if (areas.includes('emotions') && atWork) remarks.push('emotions-check')
  if (exempt) remarks.push('exempt')

  const transparency: Reason[] = contact.map((option) => ({
    question: 'contact',
    option,
    refs: [TRANSPARENCY[option]],
  }))
  // Emotion recognition is a matter of transparency as well, even with a small supporting task.
  if (areas.includes('emotions')) {
    transparency.push({ question: 'areas', option: 'emotions', refs: ['50(3)'] })
  }

  if (highRisk.length > 0) {
    const onlySector = highRisk.every((area) => AREAS[area].list === 'sector')
    if (listed.length > 0 && influence === 'unsure') remarks.push('cautious')
    if (!onlySector) {
      if (role === 'deployer') remarks.push('becomes-provider')
      remarks.push('existing-system')
      if (transparency.length > 0) remarks.push('also-transparent')
    }
    return {
      tier: 'high',
      reasons: highRisk.map((option) => ({ question: 'areas', option, refs: AREAS[option].refs })),
      remarks,
    }
  }

  return { tier: transparency.length > 0 ? 'limited' : 'minimal', reasons: transparency, remarks }
}
