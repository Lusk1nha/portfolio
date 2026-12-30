import { useEffect, useState } from "react"
import {
  HTML_LANG,
  type Language,
  localizedPath,
} from "@/domain/value-objects/Language"
import { rememberLanguage } from "@/presentation/utils/rememberLanguage"

/** The tool's words, and the way to change their language in place: a reload
 *  would lose what the visitor brought. */
export function useWords<Words extends { seoTitle: string }>(
  initial: Language,
  dictionaries: Record<Language, Words>,
  path: string
) {
  const [language, setLanguage] = useState(initial)
  const t = dictionaries[language]

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[language]
    document.title = t.seoTitle
  }, [language, t])

  function choose(next: Language) {
    setLanguage(next)
    rememberLanguage(next)
    window.history.replaceState(
      null,
      "",
      localizedPath(next, path) + window.location.search
    )
  }

  return { language, t, choose }
}
