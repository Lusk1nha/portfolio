import { describe, expect, it } from "vitest"
import fs from "node:fs"
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_REGISTRY,
  languageBase,
  languageFromPath,
  LANGUAGES,
  localizedPath,
} from "./Language"

describe("localized URLs", () => {
  it("keeps English at the root", () => {
    expect(languageBase("en")).toBe("/")
    expect(localizedPath("en", "/")).toBe("/")
    expect(localizedPath("en", "/cv")).toBe("/cv")
  })

  it("prefixes the other languages", () => {
    expect(localizedPath("pt", "/")).toBe("/pt")
    expect(localizedPath("fr", "/projects/baixou")).toBe("/fr/projects/baixou")
  })

  it("reads the language from whole segments only", () => {
    expect(languageFromPath("/")).toBe("en")
    expect(languageFromPath("/es")).toBe("es")
    expect(languageFromPath("/pt/cv")).toBe("pt")
    expect(languageFromPath("/zh/cv")).toBe("zh")
    expect(languageFromPath("/en/cv")).toBe("en")
    expect(languageFromPath("/ptx")).toBe("en")
  })
})

describe("language registry", () => {
  it.each(LANGUAGES)("%s is fully described", (language) => {
    for (const value of Object.values(LANGUAGE_REGISTRY[language])) {
      expect(value).not.toBe("")
    }
  })

  // The script runs before any module, so it cannot import the registry.
  it("matches the redirect script in index.html", () => {
    const html = fs.readFileSync("index.html", "utf-8")
    const prefixed = LANGUAGES.filter((l) => l !== DEFAULT_LANGUAGE).join("|")
    expect(html).toContain(`/^(${prefixed})$/`)
  })
})
