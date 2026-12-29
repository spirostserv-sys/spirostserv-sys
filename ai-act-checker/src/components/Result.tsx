import { ArrowRight, Info } from 'lucide-react'
import { useTranslation } from '../i18n'
import { needsReadiness, type Report } from '../lib/report'
import { Button } from './Button'
import { TierScale } from './TierScale'
import { TIER_LOOK } from './look'

interface ResultProps {
  report: Report
  onChange: () => void
  onRestart: () => void
  onReadiness: () => void
  onReport: () => void
}

export function Result({ report, onChange, onRestart, onReadiness, onReport }: ResultProps) {
  const { t } = useTranslation()
  const tier = report.tier.id
  const { icon: Icon, color } = TIER_LOOK[tier]
  const { title, text, name } = t.tiers[tier]
  const managed = needsReadiness(tier)

  return (
    <div className="mx-auto max-w-4xl">
      <p className="flex items-center gap-2 text-sm font-medium">
        <Icon aria-hidden className="size-5" style={{ color }} />
        {t.result.heading}: {name}
      </p>
      <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-2xl leading-7">{text}</p>

      <div className="mt-8">
        <TierScale tier={tier} />
        {(tier === 'limited' || tier === 'minimal') && (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{t.result.names}</p>
        )}
      </div>

      <h2 className="mt-10 text-lg font-semibold">{t.result.why}</h2>
      {report.reasons.length === 0 ? (
        <p className="mt-2 leading-7">{t.result.good}</p>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-panel">
          {report.reasons.map(({ id, text, references }) => (
            <li key={`${id}-${references[0]}`} className="px-4 py-3 sm:flex sm:items-baseline sm:gap-6">
              <p className="flex-1 leading-6">{text}</p>
              <p className="text-sm text-muted">{references.join(', ')}</p>
            </li>
          ))}
        </ul>
      )}

      {report.remarks.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-semibold">{t.result.remarks}</h2>
          <ul className="mt-3 grid gap-3">
            {report.remarks.map(({ id, text }) => (
              <li key={id} className="flex gap-3 rounded-lg border border-line bg-panel p-4 leading-7">
                <Info aria-hidden className="mt-1 size-5 shrink-0 text-muted" />
                {text}
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        {managed && (
          <Button variant="primary" onClick={onReadiness}>
            {t.result.toReadiness}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        )}
        <Button variant={managed ? 'secondary' : 'primary'} onClick={onReport}>
          {t.result.toReport}
        </Button>
        <Button variant="quiet" onClick={onChange}>
          {t.result.change}
        </Button>
        <Button variant="quiet" onClick={onRestart}>
          {t.result.restart}
        </Button>
      </div>
    </div>
  )
}
