import { useEffect } from "react"
import { HTML_LANG } from "@/domain/value-objects/Language"
import type { Locale } from "@/infrastructure/content/types"
import { LanguageContext } from "./languageContext"

/** The URL decides the language, so it never changes within a page load. */
export function LanguageProvider({
  locale,
  children,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  // Already set in prerendered pages; the dev server and the 404 page need it.
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale.language]
  }, [locale.language])

  return (
    <LanguageContext.Provider value={locale}>
      {children}
    </LanguageContext.Provider>
  )
}
