import type { Language } from "@/domain/value-objects/Language"
import { fill, withShell } from "@/presentation/tool/i18n"
import { en } from "./en"
import { es } from "./es"
import { fr } from "./fr"
import { pt, type Dictionary } from "./pt"
import { zh } from "./zh"

export type { Dictionary }

export const DICTIONARIES: Record<Language, Dictionary> = withShell({
  pt,
  en,
  es,
  fr,
  zh,
})

/** "e-mail" never breaks in two: word joiners around its hyphen. */
export const whole = (text: string) =>
  text.replaceAll("e-mail", "e\u2060-\u2060mail")

export { fill }
