import { ArrowRight, Flag } from 'lucide-react'
import { CONTROLS, GROUPS, STATUSES } from '../data/controls'
import { useTranslation } from '../i18n'
import type { ControlId, Readiness, Status, Tier } from '../types'
import { Button } from './Button'
import { STATUS_LOOK, tint } from './look'
import { ProgressBar } from './ProgressBar'

interface ReadinessPageProps {
  tier: Tier
  readiness: Readiness
  onChange: (id: ControlId, status: Status) => void
  onReport: () => void
}

export function ReadinessPage({ tier, readiness, onChange, onReport }: ReadinessPageProps) {
  const { t } = useTranslation()
  const answered = CONTROLS.filter(({ id }) => readiness[id]).length

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl leading-tight font-semibold tracking-tight">{t.readiness.title}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">{t.readiness.text}</p>

      {GROUPS.map((group) => (
        <section key={group} className="mt-10">
          <h2 className="text-lg font-semibold">{t.readiness.groups[group]}</h2>
          <div className="mt-3 grid gap-3">
            {CONTROLS.filter((control) => control.group === group).map(({ id, iso, nist, essential }) => (
              <article key={id} className="rounded-lg border border-line bg-panel p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                  <h3 id={`${id}-title`} className="leading-6 font-semibold">
                    {t.controls[id].title}
                  </h3>
                  {essential.includes(tier) && (
                    <p className="flex items-center gap-1.5 text-sm text-muted">
                      <Flag aria-hidden className="size-3.5" />
                      {t.readiness.essential}
                    </p>
                  )}
                </div>
                <p id={`${id}-text`} className="mt-1 max-w-2xl leading-7">
                  {t.controls[id].text}
                </p>
                <div
                  role="radiogroup"
                  aria-labelledby={`${id}-title`}
                  aria-describedby={`${id}-text`}
                  className="mt-3 grid gap-2 sm:grid-cols-3"
                >
                  {STATUSES.map((status) => {
                    const { icon: Icon, color } = STATUS_LOOK[status]
                    const checked = readiness[id] === status
                    return (
                      <label
                        key={status}
                        className={`relative flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${checked ? '' : 'border-line-strong text-muted hover:bg-raised hover:text-ink'}`}
                        style={checked ? { borderColor: color, backgroundColor: tint(color) } : undefined}
                      >
                        <input
                          type="radio"
                          name={id}
                          checked={checked}
                          onChange={() => onChange(id, status)}
                          className="absolute inset-0 cursor-pointer opacity-0"
                        />
                        <Icon aria-hidden className="size-4 shrink-0" style={checked ? { color } : undefined} />
                        {t.readiness.statuses[status]}
                      </label>
                    )
                  })}
                </div>
                <p className="mt-3 font-mono text-xs leading-5 text-muted">
                  ISO/IEC 42001 {iso.join(', ')} · NIST {nist.join(', ')}
                </p>
              </article>
            ))}
          </div>
        </section>
      ))}

      <div className="mt-10">
        <p role="status" className="mb-2 text-sm text-muted">
          {t.readiness.progress(answered, CONTROLS.length)}
        </p>
        <ProgressBar value={answered} total={CONTROLS.length} />
        <Button variant="primary" onClick={onReport} className="mt-6">
          {t.readiness.toReport}
          <ArrowRight aria-hidden className="size-4" />
        </Button>
      </div>
    </div>
  )
}
