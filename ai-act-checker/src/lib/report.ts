import { CHECKED, CONSOLIDATED, lawUrl } from '../data/law'
import { CONTROLS } from '../data/controls'
import { optionText, type Translation } from '../i18n'
import type { Answers, Readiness, Tier } from '../types'
import { classify } from './classify'
import { dutiesFor } from './duties'
import { formatDate } from './format'
import { actionPlan, readinessLevel, readinessScore } from './plan'
import { formatRef } from './refs'

const CROSSWALK_URL =
  'https://airc.nist.gov/docs/NIST_AI_RMF_to_ISO_IEC_42001_Crosswalk.pdf'
export const MAX_NAME = 80

/** A prohibited use must stop, and the AI Act does not cover the last one. */
export const needsReadiness = (tier: Tier): boolean =>
  tier !== 'prohibited' && tier !== 'out-of-scope'

/** Everything in the report, in one language. The page, the text and the data file all use it. */
export function createReport(
  name: string,
  answers: Answers,
  readiness: Readiness,
  today: string,
  translation: Translation,
) {
  const { lang, t } = translation
  const { tier, reasons, remarks } = classify(answers)
  const managed = needsReadiness(tier)
  const level = managed ? readinessLevel(tier, readiness) : null

  return {
    system: name.trim() || t.report.unnamed,
    date: today,
    tier: { id: tier, name: t.tiers[tier].name, summary: t.tiers[tier].text, fine: t.tiers[tier].fine },
    reasons: reasons.map(({ question, option, refs }) => ({
      id: option,
      text: optionText(translation, question, option).title,
      references: refs.map((ref) => formatRef(ref, lang)),
    })),
    remarks: remarks.map((id) => ({ id, text: t.remarks[id] })),
    legalDuties: dutiesFor(answers).map(({ id, refs, from, binding }) => ({
      id,
      title: t.duties[id].title,
      action: t.duties[id].text,
      references: refs.map((ref) => formatRef(ref, lang)),
      appliesFrom: from,
      inForce: from <= today,
      binding,
    })),
    readiness: level && {
      score: readinessScore(readiness),
      level,
      levelName: t.report.levels[level].title,
      unanswered: CONTROLS.filter(({ id }) => !readiness[id]).length,
    },
    governancePlan: managed
      ? actionPlan(tier, readiness).map(({ control, priority }) => ({
          id: control.id,
          priority,
          status: readiness[control.id] ?? 'not-started',
          title: t.controls[control.id].title,
          action: t.controls[control.id].action,
          iso42001: control.iso,
          nistAiRmf: control.nist,
          aiAct: control.act.map((ref) => formatRef(ref, lang)),
        }))
      : [],
    limitations: t.report.limitations,
    sources: {
      law: lawUrl(lang),
      consolidated: CONSOLIDATED,
      checked: CHECKED,
      crosswalk: CROSSWALK_URL,
    },
  }
}

export type Report = ReturnType<typeof createReport>

export const toJson = (report: Report): string => `${JSON.stringify(report, null, 2)}\n`

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }

/** Text that a visitor typed must stay plain text wherever the Markdown is shown. */
export const escapeMarkdown = (text: string): string =>
  text
    .replace(/\s+/g, ' ')
    .replace(/[!-/:-@[-`{-~]/g, (character) => ENTITIES[character] ?? `\\${character}`)

export function toMarkdown(report: Report, { lang, t }: Translation): string {
  const { system, date, tier, reasons, remarks, legalDuties, readiness, governancePlan } = report
  const day = (value: string) => formatDate(value, lang)
  const lines: string[] = [
    `# ${t.appName}`,
    '',
    `- **${t.wizard.name}:** ${escapeMarkdown(system)}`,
    `- **${t.report.date}:** ${day(date)}`,
    `- **${t.report.level}:** ${tier.name}`,
  ]
  if (readiness) lines.push(`- **${t.report.readiness}:** ${readiness.score}% (${readiness.levelName})`)
  lines.push('', tier.summary)
  if (tier.fine) lines.push('', tier.fine)

  lines.push('', `## ${t.result.why}`, '')
  if (reasons.length === 0) lines.push(t.result.good)
  for (const { text, references } of reasons) lines.push(`- ${text} (${references.join(', ')})`)
  for (const { text } of remarks) lines.push('', `> ${text}`)

  lines.push('', `## ${t.report.legal}`, '')
  if (legalDuties.length === 0) lines.push(t.report.noDuties)
  legalDuties.forEach(({ title, action, references, appliesFrom, inForce, binding }, index) => {
    const when = inForce ? t.report.now(day(appliesFrom)) : t.report.later(day(appliesFrom))
    const label = binding ? when : t.report.advice
    lines.push(`${index + 1}. **${title}.** ${action} _${label}. ${references.join(', ')}._`)
  })

  if (readiness) {
    lines.push('', `## ${t.report.governance}`, '', t.report.governanceText, '')
    if (readiness.unanswered > 0) lines.push(t.report.unfinished(readiness.unanswered), '')
    if (governancePlan.length === 0) lines.push(t.report.governanceDone)
    governancePlan.forEach(({ priority, title, action, iso42001, nistAiRmf }, index) => {
      const refs = `ISO/IEC 42001: ${iso42001.join(', ')}. NIST AI RMF: ${nistAiRmf.join(', ')}`
      lines.push(
        `${index + 1}. **[${t.report.priorities[priority]}] ${title}.** ${action} _${refs}._`,
      )
    })
  }

  lines.push('', `## ${t.report.limits}`, '')
  for (const text of report.limitations) lines.push(`- ${text}`)
  lines.push(
    '',
    `## ${t.report.sources}`,
    '',
    `- [${t.report.law(day(CONSOLIDATED), day(CHECKED))}](${report.sources.law})`,
    `- [${t.report.crosswalk}](${CROSSWALK_URL})`,
    '',
  )
  return lines.join('\n')
}
