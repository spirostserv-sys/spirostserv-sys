import { ClipboardCheck, Copy, Download, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { CHECKED, CONSOLIDATED } from '../data/law'
import { useTranslation } from '../i18n'
import { download, filename } from '../lib/download'
import { formatDate } from '../lib/format'
import { MAX_NAME, toJson, toMarkdown, type Report } from '../lib/report'
import { Button } from './Button'
import { LEVEL_COLOR, PRIORITY_COLOR, TIER_LOOK, tint } from './look'

interface ReportPageProps {
  report: Report
  name: string
  onName: (name: string) => void
}

export function ReportPage({ report, name, onName }: ReportPageProps) {
  const translation = useTranslation()
  const { lang, t } = translation
  const [copy, setCopy] = useState<'copied' | 'copyFailed' | null>(null)
  const { tier, readiness, legalDuties, governancePlan } = report
  const { icon: TierIcon, color } = TIER_LOOK[tier.id]

  async function copyText() {
    try {
      await navigator.clipboard.writeText(toMarkdown(report, translation))
      setCopy('copied')
    } catch {
      setCopy('copyFailed')
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-sm text-muted">
        <span className="wrap-anywhere">{report.system}</span> · {formatDate(report.date, lang)}
      </p>
      <h1 className="mt-2 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{t.report.title}</h1>

      <div className="mt-6 grid gap-4 lg:grid-cols-2 print:grid-cols-2">
        <section className="rounded-lg border border-line bg-panel p-5">
          <h2 className="text-sm text-muted">{t.report.level}</h2>
          <p className="mt-2 flex items-center gap-2.5 text-xl font-semibold">
            <TierIcon aria-hidden className="size-6 shrink-0" style={{ color }} />
            {tier.name}
          </p>
          <p className="mt-2 leading-7">{tier.summary}</p>
          {tier.fine && <p className="mt-2 text-sm leading-6 text-muted">{tier.fine}</p>}
        </section>

        <section className="rounded-lg border border-line bg-panel p-5">
          <h2 className="text-sm text-muted">{t.report.readiness}</h2>
          {readiness ? (
            <>
              <p className="mt-2 text-xl font-semibold">
                {readiness.score}% · {readiness.levelName}
              </p>
              <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-full bg-raised">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${readiness.score}%`, backgroundColor: LEVEL_COLOR[readiness.level] }}
                />
              </div>
              <p className="mt-3 leading-7">{t.report.levels[readiness.level].text}</p>
              {readiness.unanswered > 0 && (
                <p className="mt-1 text-sm leading-6 text-muted">
                  {t.report.unfinished(readiness.unanswered)}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="mt-2 text-xl font-semibold">{t.report.notAssessed}</p>
              {tier.id === 'prohibited' && <p className="mt-2 leading-7">{t.report.prohibitedLevel}</p>}
            </>
          )}
        </section>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">{t.report.legal}</h2>
        {legalDuties.length === 0 ? (
          <p className="mt-2 leading-7">{t.report.noDuties}</p>
        ) : (
          <>
            <p className="mt-1 text-muted">{t.report.legalText}</p>
            <ol className="mt-4 divide-y divide-line rounded-lg border border-line bg-panel">
              {legalDuties.map(({ id, title, action, references, appliesFrom, inForce, binding }) => {
                const date = formatDate(appliesFrom, lang)
                const tone = !binding ? 'var(--muted)' : inForce ? 'var(--critical)' : 'var(--moderate)'
                return (
                  <li key={id} className="p-4 break-inside-avoid sm:p-5 lg:grid lg:grid-cols-[1fr_15rem] lg:gap-8">
                    <div>
                      <h3 className="leading-6 font-semibold">{title}</h3>
                      <p className="mt-1 leading-7">{action}</p>
                    </div>
                    <div className="mt-2 text-sm leading-6 lg:mt-0">
                      <p className="flex items-center gap-2 font-medium">
                        <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: tone }} />
                        {!binding ? t.report.advice : inForce ? t.report.now(date) : t.report.later(date)}
                      </p>
                      <p className="text-muted">{references.join(', ')}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </>
        )}
      </section>

      {readiness && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold">{t.report.governance}</h2>
          <p className="mt-1 max-w-3xl leading-7 text-muted">{t.report.governanceText}</p>
          {governancePlan.length === 0 ? (
            <p className="mt-4 leading-7">{t.report.governanceDone}</p>
          ) : (
            <ol className="mt-4 divide-y divide-line rounded-lg border border-line bg-panel">
              {governancePlan.map(({ id, priority, title, action, iso42001, nistAiRmf, aiAct }) => (
                <li key={id} className="p-4 break-inside-avoid sm:p-5 lg:grid lg:grid-cols-[1fr_15rem] lg:gap-8">
                  <div>
                    <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 leading-6 font-semibold">
                      <span
                        className="rounded px-2 py-0.5 text-xs font-medium"
                        style={{
                          backgroundColor: tint(PRIORITY_COLOR[priority], 18),
                          boxShadow: `inset 0 0 0 1px ${PRIORITY_COLOR[priority]}`,
                        }}
                      >
                        {t.report.priorities[priority]}
                      </span>
                      {title}
                    </h3>
                    <p className="mt-1 leading-7">{action}</p>
                  </div>
                  <div className="mt-2 text-sm leading-6 text-muted lg:mt-0">
                    <p>ISO/IEC 42001: {iso42001.join(', ')}</p>
                    <p>NIST AI RMF: {nistAiRmf.join(', ')}</p>
                    {aiAct.length > 0 && (
                      <p>
                        {t.report.related}: {aiAct.join(', ')}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      <section className="mt-12 rounded-lg border border-line bg-panel p-5 print:hidden">
        <h2 className="text-xl font-semibold">{t.report.export}</h2>
        <p className="mt-1 leading-7 text-muted">{t.report.exportText}</p>
        <div className="mt-4 max-w-md">
          <label htmlFor="name" className="block font-medium">
            {t.wizard.name}
          </label>
          <p id="name-hint" className="text-sm leading-6 text-muted">
            {t.wizard.nameHint}
          </p>
          <input
            id="name"
            value={name}
            maxLength={MAX_NAME}
            autoComplete="off"
            aria-describedby="name-hint"
            onChange={(event) => onName(event.target.value)}
            className="mt-2 h-11 w-full rounded-md border border-line-strong bg-page px-3 text-base text-ink"
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={copyText}>
            {copy === 'copied' ? (
              <ClipboardCheck aria-hidden className="size-4" />
            ) : (
              <Copy aria-hidden className="size-4" />
            )}
            {t.report.copy}
          </Button>
          <Button
            onClick={() =>
              download(filename(report.system, 'md'), toMarkdown(report, translation), 'text/markdown')
            }
          >
            <Download aria-hidden className="size-4" />
            {t.report.markdown}
          </Button>
          <Button
            onClick={() => download(filename(report.system, 'json'), toJson(report), 'application/json')}
          >
            <Download aria-hidden className="size-4" />
            {t.report.json}
          </Button>
          <p role="status" className="text-sm">
            {copy && t.report[copy]}
          </p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="flex items-center gap-2.5 text-xl font-semibold">
          <TriangleAlert aria-hidden className="size-5 text-muted" />
          {t.report.limits}
        </h2>
        <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 leading-7">
          {report.limitations.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
        <h2 className="mt-8 text-xl font-semibold">{t.report.sources}</h2>
        <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 leading-7">
          <li>
            <a href={report.sources.law} rel="noreferrer" className="underline underline-offset-4">
              {t.report.law(formatDate(CONSOLIDATED, lang), formatDate(CHECKED, lang))}
            </a>
          </li>
          <li>
            <a href={report.sources.crosswalk} rel="noreferrer" className="underline underline-offset-4">
              {t.report.crosswalk}
            </a>
          </li>
        </ul>
      </section>
    </div>
  )
}
