import { describe, expect, it } from "vitest"
import { languageBase, languageFromPath, localizedPath } from "./Language"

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
