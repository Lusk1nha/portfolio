import { useContext } from "react"
import type { Locale } from "@/infrastructure/content/types"
import { LanguageContext } from "./languageContext"

export function useLanguage(): Locale {
  const locale = useContext(LanguageContext)
  if (!locale)
    throw new Error("useLanguage must be used within LanguageProvider")
  return locale
}
