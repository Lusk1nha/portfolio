export type Language = "pt" | "en" | "es" | "fr" | "zh"

export const LANGUAGES: Language[] = ["pt", "en", "es", "fr", "zh"]

/** Lives at the root; every other language has its own URL prefix. */
export const DEFAULT_LANGUAGE: Language = "en"

export const HTML_LANG: Record<Language, string> = {
  pt: "pt-BR",
  en: "en",
  es: "es",
  fr: "fr",
  zh: "zh-Hans",
}

/** Tells Google which readers a version is for; Chinese needs the script. */
export const HREFLANG: Record<Language, string> = {
  pt: "pt",
  en: "en",
  es: "es",
  fr: "fr",
  zh: "zh-Hans",
}

/** Router basename of a language: "/" or "/pt". */
export function languageBase(language: Language): string {
  return language === DEFAULT_LANGUAGE ? "/" : `/${language}`
}

/** URL of a page in a language: ("pt", "/cv") gives "/pt/cv". */
export function localizedPath(language: Language, path: string): string {
  if (language === DEFAULT_LANGUAGE) return path
  return path === "/" ? `/${language}` : `/${language}${path}`
}

/** The language a URL is written in, taken from its first segment. */
export function languageFromPath(pathname: string): Language {
  const segment = pathname.split("/")[1]
  return (
    LANGUAGES.find((l) => l === segment && l !== DEFAULT_LANGUAGE) ??
    DEFAULT_LANGUAGE
  )
}
