import { describe, expect, it } from "vitest"
import { LANGUAGES } from "@/domain/value-objects/Language"
import { CATALOG } from "@/domain/redaction/catalog"
import { DICTIONARIES } from "./i18n"
import { download } from "./download"

describe("the five dictionaries", () => {
  it.each(LANGUAGES)("%s is complete and its markers survive a rescan", (l) => {
    const t = DICTIONARIES[l]
    for (const value of Object.values(t)) expect(value).not.toBe("")
    expect(t.why).toHaveLength(DICTIONARIES.en.why.length)
    expect(t.about).toHaveLength(DICTIONARIES.en.about.length)
    expect(t.how).toHaveLength(DICTIONARIES.en.how.length)
    const markers = new Set(Object.values(CATALOG).map((d) => d.marker))
    for (const [from, to] of Object.entries(t.markers)) {
      expect(markers).toContain(from)
      // The engine knows a marker by this shape and leaves it alone.
      expect(to).toMatch(/^[A-Z_]{2,}$/)
    }
  })

  it("saves under a name that says it was cleaned", () => {
    const names: string[] = []
    const click = HTMLAnchorElement.prototype.click
    HTMLAnchorElement.prototype.click = function () {
      names.push(this.download)
    }
    URL.createObjectURL = () => "blob:x"
    URL.revokeObjectURL = () => {}
    download("a", "server.log")
    download("a", "dump")
    HTMLAnchorElement.prototype.click = click
    expect(names).toEqual(["server.clean.log", "dump.clean.txt"])
  })
})
