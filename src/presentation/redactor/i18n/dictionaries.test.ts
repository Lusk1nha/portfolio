import { describe, expect, it } from "vitest"
import { CATALOG } from "@/domain/redaction/catalog"
import { LANGUAGES } from "@/domain/value-objects/Language"
import { DICTIONARIES } from "."

/** Every string of a dictionary, with where it sits. */
function strings(value: unknown, at = ""): [string, string][] {
  if (typeof value === "string") return [[at, value]]
  return Object.entries(value as object).flatMap(([key, child]) =>
    strings(child, at ? `${at}.${key}` : key)
  )
}

const shape = (language: (typeof LANGUAGES)[number]) =>
  strings(DICTIONARIES[language]).filter(([at]) => !at.startsWith("markers."))
const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()

describe.each(LANGUAGES)("words in %s", (language) => {
  const words = shape(language)

  it("has every text the others have, none empty", () => {
    expect(words.map(([at]) => at)).toEqual(shape("en").map(([at]) => at))
    expect(words.filter(([, text]) => !text.trim())).toEqual([])
  })

  it("keeps the same blanks to fill", () => {
    const english = new Map(shape("en"))
    for (const [at, text] of words) {
      expect(holes(text), at).toEqual(holes(english.get(at)!))
    }
  })

  it("names every category and writes markers the engine can read back", () => {
    const { categories, markers } = DICTIONARIES[language]
    for (const { category, marker } of Object.values(CATALOG)) {
      expect(categories).toHaveProperty(category)
      // A marker must survive a second cleaning and a restore.
      expect(markers[marker] ?? marker).toMatch(/^[\p{Lu}\p{Lo}_]+$/u)
    }
  })
})
