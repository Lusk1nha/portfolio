import { createContext } from "react"
import type { Language } from "@/domain/value-objects/Language"
import type { Translations } from "@/i18n/pt"

export interface LanguageContextValue {
  language: Language
  t: Translations
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)
