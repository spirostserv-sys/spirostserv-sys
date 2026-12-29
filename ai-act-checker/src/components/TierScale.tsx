import { useTranslation } from '../i18n'
import type { Tier } from '../types'
import { TIER_LOOK, tint } from './look'

const SCALE: Tier[] = ['prohibited', 'high', 'limited', 'minimal']

/** The four levels with the current one marked. */
export function TierScale({ tier }: { tier: Tier }) {
  const { t } = useTranslation()
  return (
    <ol className="grid grid-cols-2 gap-2 lg:grid-cols-4 print:grid-cols-4">
      {SCALE.map((item) => {
        const { icon: Icon, color } = TIER_LOOK[item]
        const current = item === tier
        return (
          <li
            key={item}
            aria-current={current ? 'true' : undefined}
            className={`rounded-md border p-3 ${current ? '' : 'border-line text-muted'}`}
            style={current ? { borderColor: color, backgroundColor: tint(color) } : undefined}
          >
            <Icon aria-hidden className="size-5" style={current ? { color } : undefined} />
            <p className={`mt-2 text-sm leading-5 ${current ? 'font-semibold' : ''}`}>
              {t.tiers[item].name}
            </p>
            <p className="text-sm leading-5">{t.tiers[item].short}</p>
          </li>
        )
      })}
    </ol>
  )
}
