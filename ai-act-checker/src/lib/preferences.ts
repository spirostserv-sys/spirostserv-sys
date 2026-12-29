import type { Language } from '../types'

// Only these two choices are kept in the browser. The answers never are.
const LANGUAGE_KEY = 'ai-act-readiness:language'
const THEME_KEY = 'ai-act-readiness:theme'

export type Theme = 'dark' | 'light'

/** Browsers can block storage, for example in private windows. The app then works without it. */
function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // The choice then lasts until the page is closed.
  }
}

const isLanguage = (value: unknown): value is Language => value === 'en' || value === 'el'

/** The address wins, then the last choice, then the languages of the browser. */
export function loadLanguage(search: string, browser: readonly string[]): Language {
  const candidates = [
    new URLSearchParams(search).get('lang'),
    read(LANGUAGE_KEY),
    ...browser.map((language) => language.slice(0, 2).toLowerCase()),
  ]
  return candidates.find(isLanguage) ?? 'en'
}

export const saveLanguage = (language: Language): void => write(LANGUAGE_KEY, language)
export const loadTheme = (): Theme => (read(THEME_KEY) === 'light' ? 'light' : 'dark')
export const saveTheme = (theme: Theme): void => write(THEME_KEY, theme)
