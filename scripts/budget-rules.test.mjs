import { describe, expect, it } from "vitest"
import { initialScripts, overBudget } from "./budget-rules.mjs"

const budgets = { forbiddenInInitial: ["ScrollTrigger"] }

describe("bundle budget", () => {
  it("reads entry and preloaded scripts once each", () => {
    const html = `<script type="module" crossorigin src="/assets/a.js"></script>
      <link rel="modulepreload" crossorigin href="/assets/b.js">
      <link rel="modulepreload" crossorigin href="/assets/a.js">
      <link rel="preload" href="/assets/font.woff2">`
    expect(initialScripts(html)).toEqual(["assets/a.js", "assets/b.js"])
  })

  it("accepts a page within its limit", () => {
    const page = { page: "", bytes: 900, limit: 1, sources: [""], budgets }
    expect(overBudget(page)).toEqual([])
  })

  it("rejects a heavy page and an early motion library", () => {
    const page = {
      page: "cv",
      bytes: 1001,
      limit: 1,
      sources: ["ScrollTrigger"],
      budgets,
    }
    expect(overBudget(page)).toHaveLength(2)
  })
})
