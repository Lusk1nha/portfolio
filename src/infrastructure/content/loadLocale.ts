import type { Language } from "@/domain/value-objects/Language"
import type { Locale } from "./types"

const LOADERS: Record<Language, () => Promise<{ locale: Locale }>> = {
  pt: () => import("./pt"),
  en: () => import("./en"),
  es: () => import("./es"),
  fr: () => import("./fr"),
  zh: () => import("./zh"),
}

export async function loadLocale(language: Language): Promise<Locale> {
  return (await LOADERS[language]()).locale
}

/** Module of a language, as keyed in the Vite manifest. */
export function localeModule(language: Language): string {
  return `src/infrastructure/content/${language}.ts`
}
