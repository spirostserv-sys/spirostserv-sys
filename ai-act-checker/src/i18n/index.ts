import { createContext, useContext } from 'react'
import type { Language } from '../types'
import { el } from './el'
import { en, type Dictionary } from './en'

export interface Translation {
  lang: Language
  t: Dictionary
}

export const TRANSLATIONS: Record<Language, Translation> = {
  en: { lang: 'en', t: en },
  el: { lang: 'el', t: el },
}

export const TranslationContext = createContext<Translation>(TRANSLATIONS.en)

/** The texts of the current language as `t`, and the language itself as `lang`. */
export const useTranslation = () => useContext(TranslationContext)

/** The options of a question by name. A test checks that every option has a text. */
export function optionText({ t }: Translation, question: string, option: string) {
  const { options } = t.questions[question as keyof Dictionary['questions']]
  return (options as Record<string, { title: string; text: string }>)[option]
}
