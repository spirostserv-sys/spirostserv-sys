import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { EXAMPLES, type Example } from '../data/examples'
import { openQuestions } from '../data/questions'
import { optionText, useTranslation } from '../i18n'
import type { Answers } from '../types'
import { Button } from './Button'
import { CHOICE, TIER_LOOK } from './look'
import { ProgressBar } from './ProgressBar'

interface WizardProps {
  answers: Answers
  step: number
  onAnswer: (answers: Answers) => void
  onStep: (step: number) => void
  onFinish: () => void
  onExample: (example: Example) => void
}

export function Wizard({ answers, step, onAnswer, onStep, onFinish, onExample }: WizardProps) {
  const translation = useTranslation()
  const { t } = translation
  const [reminded, setReminded] = useState(false)
  const questions = openQuestions(answers)
  const { id, several, options } = questions[step]
  const { title, help } = t.questions[id]
  const answer = answers[id]
  const chosen: readonly string[] = Array.isArray(answer) ? answer : answer ? [answer] : []
  const last = step === questions.length - 1
  const Heading = step === 0 ? 'h2' : 'h1'

  function choose(option: string, checked: boolean) {
    setReminded(false)
    const list = checked ? [...chosen, option] : chosen.filter((value) => value !== option)
    onAnswer({ ...answers, [id]: several ? options.filter((value) => list.includes(value)) : option })
  }

  function next() {
    if (answer === undefined) return setReminded(true)
    setReminded(false)
    if (last) onFinish()
    else onStep(step + 1)
  }

  return (
    <div className="mx-auto max-w-4xl">
      {step === 0 && (
        <div className="mb-10">
          <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            {t.intro.title}
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-muted">{t.intro.text}</p>
        </div>
      )}

      <p className="mb-2 text-sm text-muted">{t.wizard.progress(step + 1, questions.length)}</p>
      <ProgressBar value={step + 1} total={questions.length} />

      <Heading id="question" className="mt-6 text-xl leading-snug font-semibold sm:text-2xl">
        {title}
      </Heading>
      <p id="question-help" className="mt-2 max-w-2xl leading-7 text-muted">
        {help} {several && t.wizard.several}
      </p>

      <div
        role={several ? 'group' : 'radiogroup'}
        aria-labelledby="question"
        aria-describedby="question-help"
        className={`mt-5 grid gap-2.5 ${options.length > 5 ? 'md:grid-cols-2' : ''}`}
      >
        {options.map((option) => {
          const text = optionText(translation, id, option)
          return (
            <label key={option} className={`${CHOICE} px-4 py-3`}>
              <input
                type={several ? 'checkbox' : 'radio'}
                name={id}
                checked={chosen.includes(option)}
                onChange={(event) => choose(option, event.target.checked)}
                className="mt-1 size-4 shrink-0 accent-ink outline-none"
              />
              <span>
                <span className="block leading-6 font-medium">{text.title}</span>
                <span className="block text-sm leading-6 text-muted">{text.text}</span>
              </span>
            </label>
          )
        })}
        {several && (
          <label className={`${CHOICE} px-4 py-3 md:col-span-full`}>
            <input
              type="checkbox"
              name={id}
              checked={answer !== undefined && chosen.length === 0}
              onChange={(event) =>
                onAnswer({ ...answers, [id]: event.target.checked ? [] : undefined })
              }
              className="mt-1 size-4 shrink-0 accent-ink outline-none"
            />
            <span className="leading-6 font-medium">{t.wizard.none}</span>
          </label>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {step > 0 && (
          <Button onClick={() => onStep(step - 1)}>
            <ArrowLeft aria-hidden className="size-4" />
            {t.wizard.back}
          </Button>
        )}
        <Button variant="primary" onClick={next}>
          {last && answer !== undefined ? t.wizard.finish : t.wizard.next}
          <ArrowRight aria-hidden className="size-4" />
        </Button>
        <p role="status" className="text-sm">
          {reminded && t.wizard.missing}
        </p>
      </div>

      {step === 0 && (
        <section className="mt-12 border-t border-line pt-8">
          <h2 className="font-semibold">{t.intro.examples}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {EXAMPLES.map((example) => {
              const { icon: Icon, color } = TIER_LOOK[example.tier]
              const text = t.examples[example.id]
              return (
                <li key={example.id}>
                  <button
                    type="button"
                    onClick={() => onExample(example)}
                    className="flex h-full w-full flex-col rounded-lg border border-line bg-panel p-4 text-left transition-colors hover:border-line-strong hover:bg-raised"
                  >
                    <span className="font-medium">{text.title}</span>
                    <span className="mt-1 mb-3 text-sm leading-6 text-muted">{text.text}</span>
                    <span className="mt-auto flex items-center gap-2 text-sm">
                      <Icon aria-hidden className="size-4 shrink-0" style={{ color }} />
                      {t.tiers[example.tier].name}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
