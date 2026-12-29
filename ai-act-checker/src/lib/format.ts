import type { Language } from '../types'

const LOCALES: Record<Language, string> = { en: 'en-GB', el: 'el-GR' }

/** Writes an ISO date such as 2027-12-02 in words. */
export function formatDate(date: string, lang: Language): string {
  // Without a time, the text would be read as midnight UTC and could show the day before.
  return new Date(`${date}T00:00`).toLocaleDateString(LOCALES[lang], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** Today in the visitor's own time zone, as YYYY-MM-DD. */
export function isoToday(now = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
