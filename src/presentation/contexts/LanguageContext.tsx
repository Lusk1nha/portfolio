import { createContext, useContext, useEffect } from "react"
import type { Language } from "@/domain/value-objects/Language"
import { HTML_LANG } from "@/domain/value-objects/Language"
import { pt } from "@/i18n/pt"
import { en } from "@/i18n/en"
import { es } from "@/i18n/es"
import { fr } from "@/i18n/fr"
import { zh } from "@/i18n/zh"
import type { Translations } from "@/i18n/pt"

interface LanguageContextValue {
  language: Language
  t: Translations
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

const TRANSLATIONS: Record<Language, Translations> = { pt, en, es, fr, zh }

/** The URL decides the language, so it never changes within a page load. */
export function LanguageProvider({
  language,
  children,
}: {
  language: Language
  children: React.ReactNode
}) {
  // Already set in prerendered pages; the dev server and the 404 page need it.
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[language]
  }, [language])

  return (
    <LanguageContext.Provider value={{ language, t: TRANSLATIONS[language] }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider")
  return ctx
}
