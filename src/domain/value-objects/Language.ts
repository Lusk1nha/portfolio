/**
 * One record per language. Adding a language starts here; the compiler then
 * points at the translations and content that are still missing.
 */
export const LANGUAGE_REGISTRY = {
  pt: {
    htmlLang: "pt-BR",
    hreflang: "pt",
    ogLocale: "pt_BR",
    name: "Português",
    short: "PT",
  },
  en: {
    htmlLang: "en",
    hreflang: "en",
    ogLocale: "en_US",
    name: "English",
    short: "EN",
  },
  es: {
    htmlLang: "es",
    hreflang: "es",
    ogLocale: "es_ES",
    name: "Español",
    short: "ES",
  },
  fr: {
    htmlLang: "fr",
    hreflang: "fr",
    ogLocale: "fr_FR",
    name: "Français",
    short: "FR",
  },
  zh: {
    htmlLang: "zh-Hans",
    // Tells Google which readers a version is for; Chinese needs the script.
    hreflang: "zh-Hans",
    ogLocale: "zh_CN",
    name: "简体中文",
    short: "中文",
  },
} as const

export type Language = keyof typeof LANGUAGE_REGISTRY

export const LANGUAGES = Object.keys(LANGUAGE_REGISTRY) as Language[]

const pick = (key: "htmlLang" | "hreflang" | "ogLocale") =>
  Object.fromEntries(
    LANGUAGES.map((l) => [l, LANGUAGE_REGISTRY[l][key]])
  ) as Record<Language, string>

export const HTML_LANG = pick("htmlLang")
export const HREFLANG = pick("hreflang")
export const OG_LOCALE = pick("ogLocale")

/** Lives at the root; every other language has its own URL prefix. */
export const DEFAULT_LANGUAGE: Language = "en"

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
