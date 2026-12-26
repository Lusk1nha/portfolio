import type { Language } from "@/domain/value-objects/Language"

const LOCALES: Record<Language, string> = {
  pt: "pt-BR",
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  zh: "zh-CN",
}

/** Formats a "YYYY-MM" date as a short month and year. */
export function formatMonth(date: string, language: Language): string {
  const [year, month] = date.split("-").map(Number)
  return new Date(year, month - 1).toLocaleDateString(LOCALES[language], {
    month: "short",
    year: "numeric",
  })
}
