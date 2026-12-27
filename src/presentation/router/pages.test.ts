import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { en } from "@/i18n/en"
import { NAV_PAGES, PAGES, pageModule } from "./pages"

describe("page registry", () => {
  it.each(PAGES)("$id has a module that loads", async (page) => {
    expect(fs.existsSync(pageModule(page))).toBe(true)
    await expect(page.load()).resolves.toBeTypeOf("function")
  })

  it.each(PAGES)("$id has concrete URLs to prerender", (page) => {
    const paths = page.staticPaths?.() ?? [page.path]
    expect(paths.length).toBeGreaterThan(0)
    expect(paths.every((path) => !path.includes(":"))).toBe(true)
  })

  it.each(NAV_PAGES)("$id has a navigation label", ({ id }) => {
    expect(en.nav[id]).toBeTruthy()
  })
})
