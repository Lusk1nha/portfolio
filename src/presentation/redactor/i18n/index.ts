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

export { fill }
