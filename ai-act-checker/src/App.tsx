import { useEffect, useRef, useState } from 'react'
import { Footer } from './components/Footer'
import { Header, type View } from './components/Header'
import { ReadinessPage } from './components/ReadinessPage'
import { ReportPage } from './components/ReportPage'
import { Result } from './components/Result'
import { SimulatorPage } from './components/SimulatorPage'
import { Wizard } from './components/Wizard'
import type { Example } from './data/examples'
import { isClassified } from './data/questions'
import { TRANSLATIONS, TranslationContext } from './i18n'
import { isoToday } from './lib/format'
import { loadLanguage, loadTheme, saveLanguage, saveTheme } from './lib/preferences'
import { createReport, needsReadiness } from './lib/report'
import type { Answers, Language, Readiness } from './types'

/** All of this lives in memory only, so it is gone when the page is closed or reloaded. */
interface System {
  answers: Answers
  readiness: Readiness
  name: string
  example?: Example['id']
}

const EMPTY: System = { answers: {}, readiness: {}, name: '' }

/** The wizard shows a question, or the result when the last one is answered. */
type Step = number | 'result'

export default function App() {
  const [lang, setLang] = useState(() => loadLanguage(location.search, navigator.languages))
  const [theme, setTheme] = useState(loadTheme)
  const [system, setSystem] = useState(EMPTY)
  const [view, setView] = useState<View>('risk')
  const [step, setStep] = useState<Step>(0)
  const main = useRef<HTMLElement>(null)
  const page = `${view}-${view === 'risk' ? step : ''}`
  const shown = useRef(page)

  const translation = TRANSLATIONS[lang]
  const { t } = translation
  const { answers, readiness, name, example } = system
  const systemName = name || (example ? t.examples[example].title : '')
  const report = isClassified(answers)
    ? createReport(systemName, answers, readiness, isoToday(), translation)
    : null
  const managed = report !== null && needsReadiness(report.tier.id)

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.appName
  }, [lang, t])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // A new page starts at the top, and screen readers start reading there.
  useEffect(() => {
    if (shown.current === page) return
    shown.current = page
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [page])

  function changeLanguage(next: Language) {
    setLang(next)
    saveLanguage(next)
    // Otherwise a reload would go back to the language in the address.
    if (location.search) history.replaceState(null, '', location.pathname)
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    saveTheme(next)
  }

  function open(next: Pick<System, 'answers' | 'readiness'> & Partial<System>, at: Step) {
    setSystem({ ...EMPTY, ...next })
    setStep(at)
  }

  const available = (item: View) =>
    item === 'readiness' ? managed : item === 'report' ? report !== null : true

  return (
    <TranslationContext value={translation}>
      <div className="flex min-h-dvh flex-col">
        <Header
          view={view}
          available={available}
          theme={theme}
          onNavigate={setView}
          onToggleTheme={toggleTheme}
          onChangeLanguage={changeLanguage}
        />
        <main ref={main} tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          {view === 'risk' &&
            (step === 'result' && report ? (
              <Result
                report={report}
                onChange={() => setStep(0)}
                onRestart={() => open(EMPTY, 0)}
                onReadiness={() => setView('readiness')}
                onReport={() => setView('report')}
              />
            ) : (
              <Wizard
                answers={answers}
                step={step === 'result' ? 0 : step}
                onAnswer={(next) => setSystem({ ...system, answers: next, example: undefined })}
                onStep={setStep}
                onFinish={() => setStep('result')}
                onExample={({ id, answers, readiness }) => open({ answers, readiness, example: id }, 'result')}
              />
            ))}
          {view === 'readiness' && report && (
            <ReadinessPage
              tier={report.tier.id}
              readiness={readiness}
              onChange={(id, status) => setSystem({ ...system, readiness: { ...readiness, [id]: status } })}
              onReport={() => setView('report')}
            />
          )}
          {view === 'report' && report && (
            <ReportPage
              report={report}
              name={systemName}
              onName={(next) => setSystem({ ...system, name: next, example: undefined })}
            />
          )}
          {view === 'simulator' && <SimulatorPage />}
        </main>
        <Footer />
      </div>
    </TranslationContext>
  )
}
