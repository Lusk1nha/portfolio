import type { Language } from "./Language"

/** Content written in every language of the site. */
export type LocalText = Readonly<Record<Language, string>>
export type LocalList = Readonly<Record<Language, readonly string[]>>

export function localText(text: LocalText, language: Language): string {
  return text[language]
}

export function localTextArray(
  list: LocalList,
  language: Language
): readonly string[] {
  return list[language]
}
