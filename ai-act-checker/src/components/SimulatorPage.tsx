import { Bot, UserRound } from 'lucide-react'
import { useState } from 'react'
import { ATTACKS, PROTECTIONS } from '../data/attacks'
import { useTranslation } from '../i18n'
import { formatRef } from '../lib/refs'
import { simulate } from '../lib/simulate'
import type { ProtectionId } from '../types'
import { CHOICE, OUTCOME_LOOK, tint } from './look'

export function SimulatorPage() {
  const { lang, t } = useTranslation()
  const [attack, setAttack] = useState(ATTACKS[0])
  const [active, setActive] = useState<ProtectionId[]>([])

  const text = t.attacks[attack.id]
  const outcome = simulate(attack, active)
  const reply = text.replies[outcome]
  const { icon: OutcomeIcon, color } = OUTCOME_LOOK[outcome]

  const rules = [
    { name: t.simulator.law, items: attack.act.map((ref) => `${formatRef(ref, lang)}: ${t.simulator.refs[ref]}`) },
    { name: 'ISO/IEC 42001', items: attack.iso.map((ref) => `${ref}: ${t.simulator.refs[ref]}`) },
    { name: 'NIST AI RMF', items: attack.nist },
    { name: t.simulator.names, items: attack.names },
  ]

  return (
    <div>
      <h1 className="max-w-3xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
        {t.simulator.title}
      </h1>
      <p className="mt-4 max-w-3xl leading-7 text-muted">{t.simulator.text}</p>

      <div role="radiogroup" aria-label={t.simulator.attack} className="mt-8 grid gap-3 md:grid-cols-3">
        {ATTACKS.map((item) => (
          <label key={item.id} className={`${CHOICE} px-4 py-3`}>
            <input
              type="radio"
              name="attack"
              checked={item === attack}
              onChange={() => setAttack(item)}
              className="mt-1 size-4 shrink-0 accent-ink outline-none"
            />
            <span>
              <span className="block leading-6 font-medium">{t.attacks[item.id].title}</span>
              <span className="block text-sm leading-6 text-muted">{t.attacks[item.id].kind}</span>
            </span>
          </label>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-x-6 gap-y-4 lg:grid-cols-[3fr_2fr] lg:grid-rows-[auto_1fr]">
        <section className="rounded-lg border border-line bg-panel p-5 lg:min-h-96">
          <p className="leading-7">{text.scene}</p>
          <div className="mt-5 grid gap-4">
            <Message icon={UserRound} who={text.who}>
              {text.message}
            </Message>
            <div aria-live="polite">
              <Message icon={Bot} who={t.simulator.assistant} color={color}>
                {reply.say}
              </Message>
              {reply.note && <p className="mt-3 pl-11 text-sm leading-6 text-muted">{reply.note}</p>}
            </div>
          </div>
        </section>

        <fieldset className="grid gap-2.5 lg:row-span-2">
          <legend className="mb-3 text-lg font-semibold">{t.simulator.protections}</legend>
          {PROTECTIONS.map((id) => (
            <label key={id} className={`${CHOICE} px-4 py-3`}>
              <input
                type="checkbox"
                checked={active.includes(id)}
                onChange={(event) =>
                  setActive(event.target.checked ? [...active, id] : active.filter((item) => item !== id))
                }
                className="mt-1 size-4 shrink-0 accent-ink outline-none"
              />
              <span>
                <span className="block leading-6 font-medium">{t.protections[id].title}</span>
                <span className="block text-sm leading-6 text-muted">{t.protections[id].text}</span>
              </span>
            </label>
          ))}
        </fieldset>

        {/* On a phone it stays in view while the protections above it are switched. */}
        <p
          role="status"
          className="flex items-center gap-2.5 rounded-md border px-4 py-3 font-semibold max-lg:sticky max-lg:bottom-3"
          style={{ borderColor: color, backgroundColor: tint(color) }}
        >
          <OutcomeIcon aria-hidden className="size-5 shrink-0" style={{ color }} />
          {t.simulator.outcomes[outcome]}
        </p>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {(['happened', 'firewall', 'helps'] as const).map((part) => (
          <section key={part}>
            <h2 className="text-lg font-semibold">{t.simulator[part]}</h2>
            <p className="mt-2 leading-7">{text[part]}</p>
          </section>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">{t.simulator.rules}</h2>
        <p className="mt-2 max-w-3xl leading-7">{text.law}</p>
        <dl className="mt-4 grid gap-x-8 gap-y-5 rounded-lg border border-line bg-panel p-5 sm:grid-cols-2">
          {rules.map(({ name, items }) => (
            <div key={name}>
              <dt className="font-medium">{name}</dt>
              {items.map((item) => (
                <dd key={item} className="mt-1 text-sm leading-6 text-muted">
                  {item}
                </dd>
              ))}
            </div>
          ))}
        </dl>
        <p className="mt-4 max-w-3xl leading-7 text-muted">{t.simulator.honest}</p>
      </section>
    </div>
  )
}

interface MessageProps {
  icon: typeof Bot
  who: string
  color?: string
  children: string
}

function Message({ icon: Icon, who, color, children }: MessageProps) {
  return (
    <div className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-raised">
        <Icon aria-hidden className="size-4" />
      </span>
      <div>
        <p className="text-sm leading-8 text-muted">{who}</p>
        <p
          className="rounded-md border border-line-strong bg-raised px-4 py-3 leading-7"
          style={color ? { borderColor: color } : undefined}
        >
          {children}
        </p>
      </div>
    </div>
  )
}
