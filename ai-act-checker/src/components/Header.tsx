import { Languages, Moon, Scale, Sun } from 'lucide-react'
import { useTranslation } from '../i18n'
import type { Theme } from '../lib/preferences'
import type { Language } from '../types'
import { Button } from './Button'

export type View = 'risk' | 'readiness' | 'report' | 'simulator'
const VIEWS: View[] = ['risk', 'readiness', 'report', 'simulator']

interface HeaderProps {
  view: View
  available: (view: View) => boolean
  theme: Theme
  onNavigate: (view: View) => void
  onToggleTheme: () => void
  onChangeLanguage: (lang: Language) => void
}

/** Named in the other language, because that is what its readers look for. */
const LANGUAGE_BUTTON: Record<Language, { lang: Language; label: string }> = {
  en: { lang: 'el', label: 'Ελληνικά' },
  el: { lang: 'en', label: 'English' },
}

export function Header(props: HeaderProps) {
  const { view, available, theme, onNavigate, onToggleTheme, onChangeLanguage } = props
  const { lang, t } = useTranslation()
  const ThemeIcon = theme === 'dark' ? Sun : Moon
  const other = LANGUAGE_BUTTON[lang]

  return (
    <header className="border-b border-line print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4 sm:px-6">
        <p className="flex min-h-14 items-center gap-2.5 text-sm font-semibold">
          <Scale aria-hidden className="size-5 text-strong" />
          {t.appShortName}
        </p>

        <nav
          aria-label={t.header.navigation}
          className="order-last -mx-1 w-full lg:order-none lg:mx-auto lg:w-auto"
        >
          <ul className="flex">
            {VIEWS.map((item) => (
              <li key={item} className="flex-auto">
                <button
                  type="button"
                  disabled={!available(item)}
                  aria-current={item === view ? 'page' : undefined}
                  onClick={() => onNavigate(item)}
                  className={`min-h-11 w-full border-b-2 px-1 text-xs font-medium transition-colors min-[26rem]:text-sm sm:px-3 lg:min-h-14 lg:px-4 ${
                    item === view
                      ? 'border-ink text-ink'
                      : 'border-transparent text-muted enabled:hover:text-ink disabled:opacity-50'
                  }`}
                >
                  {t.header.views[item]}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center lg:ml-0">
          <Button
            variant="quiet"
            lang={other.lang}
            onClick={() => onChangeLanguage(other.lang)}
            className="px-3"
          >
            <Languages aria-hidden className="size-4" />
            {other.label}
          </Button>
          <Button
            variant="quiet"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.header.toLight : t.header.toDark}
            className="px-3"
          >
            <ThemeIcon aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
