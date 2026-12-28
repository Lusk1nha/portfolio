import { describe, expect, it } from "vitest"
import {
  initialScripts,
  initialStyles,
  lazyFiles,
  overBudget,
} from "./budget-rules.mjs"

const budgets = { forbiddenInInitial: ["ScrollTrigger"] }

describe("bundle budget", () => {
  it("reads entry and preloaded scripts once each", () => {
    const html = `<script type="module" crossorigin src="/assets/a.js"></script>
      <link rel="modulepreload" crossorigin href="/assets/b.js">
      <link rel="modulepreload" crossorigin href="/assets/a.js">
      <link rel="preload" href="/assets/font.woff2">`
    expect(initialScripts(html)).toEqual(["assets/a.js", "assets/b.js"])
  })

  it("reads the style sheets of a page", () => {
    const html = `<link rel="stylesheet" crossorigin href="/assets/a.css">
      <link rel="preload" href="/assets/b.css">`
    expect(initialStyles(html)).toEqual(["assets/a.css"])
  })

  it("weighs a feature with what it brings along, minus what is there", () => {
    const sources = {
      "assets/world-x.js": 'import{a}from"./react.js";import"./extra.js";',
      "assets/extra.js": 'import{b}from "./deep.js"',
      "assets/deep.js": "",
      "assets/react.js": "",
      "assets/other.js": "",
      "assets/world-x.css": "",
    }
    expect(
      lazyFiles({
        files: Object.keys(sources),
        prefix: "world-",
        initial: ["assets/react.js"],
        read: (file) => sources[file],
      })
    ).toEqual([
      "assets/deep.js",
      "assets/extra.js",
      "assets/world-x.css",
      "assets/world-x.js",
    ])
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
