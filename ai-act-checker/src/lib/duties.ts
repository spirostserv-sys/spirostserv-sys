import { AREAS, DATES } from '../data/law'
import type { Answers, Area, Duty, DutyId } from '../types'
import { classify, isListedHighRisk } from './classify'

/** The legal duties of this company for this system, the earliest first. */
export function dutiesFor(answers: Answers): Duty[] {
  const { role, practices = [], areas = [], contact = [] } = answers
  const { tier, reasons, remarks } = classify(answers)
  if (tier === 'out-of-scope') return []

  const duties: Duty[] = []
  const add = (id: DutyId, refs: string[], from: string, binding = true) =>
    duties.push({ id, refs, from, binding })

  if (tier === 'prohibited') {
    const onlyImages = practices.every((practice) => practice === 'intimate')
    add('stop', ['5'], onlyImages ? DATES.intimateImages : DATES.prohibitions)
    return duties
  }

  const has = (list: 'annex-iii' | 'product' | 'sector') =>
    areas.some((area) => AREAS[area].list === list)
  const listed = isListedHighRisk(answers)

  if (has('sector')) {
    add('sector-rules', ['2(2)', 'Annex I'], DATES.products)
    // Article 2(2) keeps the rest of the AI Act away from a system that is high risk only for this.
    if (reasons.every(({ option }) => AREAS[option as Area].list === 'sector')) return duties
  }

  const provides = role !== 'deployer'
  const deploys = role !== 'provider'

  add('literacy', ['4'], DATES.prohibitions)

  if (provides && contact.includes('talks')) add('tell-people', ['50(1)'], DATES.transparency)
  // Systems from before 2 August 2026 had until 2 December 2026, under Article 111(4).
  if (provides && contact.includes('generates')) add('mark-output', ['50(2)'], DATES.transparency)
  if (deploys) {
    if (contact.includes('deepfakes')) add('label-deepfakes', ['50(4)'], DATES.transparency)
    if (contact.includes('informs-public')) add('label-texts', ['50(4)'], DATES.transparency)
    if (areas.includes('emotions')) add('inform-biometrics', ['50(3)'], DATES.transparency)
  }
  if (!provides && (contact.includes('talks') || contact.includes('generates'))) {
    add('ask-supplier', ['50(1)', '50(2)'], DATES.transparency, false)
  }

  if (remarks.includes('exempt')) {
    if (provides) add('document-exemption', ['6(4)', '49(2)'], DATES.highRisk)
    else add('ask-exemption', ['6(3)', '6(4)'], DATES.highRisk, false)
  }

  if (listed || has('product')) {
    const from = listed ? DATES.highRisk : DATES.products
    if (provides) {
      add('risk-and-data', ['9', '10'], from)
      add('documentation', ['11', '12', '13'], from)
      add('security', ['14', '15'], from)
      add('conformity', ['16', '17', '43', '47', '48', ...(listed ? ['49'] : [])], from)
      add('after-sale', ['72', '73'], from)
    }
    if (deploys) {
      add('oversight', ['26(1)', '26(2)', '26(5)'], from)
      add('keep-logs', ['26(6)'], from)
      if (listed) {
        const atWork: Area[] = ['employment', 'identification', 'emotions']
        if (areas.some((area) => atWork.includes(area))) add('tell-workers', ['26(7)'], from)
        // Critical infrastructure is about equipment, and Article 27 leaves it out.
        const aboutPeople = areas.some(
          (area) => AREAS[area].list === 'annex-iii' && area !== 'infrastructure',
        )
        if (aboutPeople) add('tell-affected', ['26(11)'], from)
        if (areas.includes('credit')) add('rights-assessment', ['27'], from)
        else if (aboutPeople) add('public-body', ['27', '49(3)'], from)
      }
    }
  }

  return duties.sort((a, b) => a.from.localeCompare(b.from))
}
