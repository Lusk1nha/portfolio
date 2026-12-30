import type { Language } from "@/domain/value-objects/Language"
import { en } from "./en"
import { es } from "./es"
import { fr } from "./fr"
import { pt, type Dictionary } from "./pt"
import { zh } from "./zh"

export type { Dictionary }

export const DICTIONARIES: Record<Language, Dictionary> = { pt, en, es, fr, zh }

/** `fill("{n} lines", { n: 3 })` gives "3 lines". */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key) => String(values[key] ?? whole))
