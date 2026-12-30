import type { Language } from "@/domain/value-objects/Language"
import { en } from "./en"
import { es } from "./es"
import { fr } from "./fr"
import { pt } from "./pt"
import type { About, Shell } from "./shell"
import { zh } from "./zh"

export type { About, Shell }

const SHELL: Record<Language, Shell> = { pt, en, es, fr, zh }

/** Joins a tool's own words to the shared ones, in every language. */
export const withShell = <Words>(words: Record<Language, Words>) =>
  Object.fromEntries(
    Object.entries(words).map(([language, own]) => [
      language,
      { ...SHELL[language as Language], ...own },
    ])
  ) as Record<Language, Shell & Words>

/** `fill("{n} lines", { n: 3 })` gives "3 lines". */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key) => String(values[key] ?? whole))
