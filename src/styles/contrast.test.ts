import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { SYNTAX } from "@/infrastructure/data/syntax.data"
import { renderThemes } from "../../scripts/themes-render.mjs"

/** WCAG 2.2 AA for body text. */
const AA = 4.5

/** Secondary text is small and monospaced, so it gets more than the minimum. */
const MUTED = 5.3

/** The amber of the logo. */
const BRAND_AMBER = "#ff9f38"

const read = (file: string) => fs.readFileSync(file, "utf-8")
const registry: Record<
  string,
  { signature: boolean; tokens: Record<string, string> }
> = JSON.parse(read("src/styles/themes.json"))

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

const PAIRS = [
  ["fg", "bg"],
  ["fg", "surface"],
  ["muted", "bg"],
  ["muted", "surface"],
  ["muted", "surface-2"],
  ["accent", "bg"],
  ["accent", "surface"],
  ["accent-fg", "accent"],
  ["success", "surface"],
  ["destructive", "surface"],
]

describe("theme registry", () => {
  it("matches the generated files", () => {
    const { css, ts } = renderThemes(registry)
    expect(read("src/styles/themes.css"), "run scripts/themes.mjs").toBe(css)
    expect(read("src/infrastructure/data/themes.data.ts")).toBe(ts)
  })

  it("uses the amber of the logo by default", () => {
    expect(registry["ayu-dark"].tokens.accent).toBe(BRAND_AMBER)
  })

  it.each(Object.entries(registry))("%s meets WCAG AA", (_, { tokens }) => {
    for (const [text, background] of PAIRS) {
      expect(
        contrast(tokens[text], tokens[background]),
        `${text} on ${background}`
      ).toBeGreaterThanOrEqual(text === "muted" ? MUTED : AA)
    }
  })
})

/** WCAG 2.2 AA for shapes that mean something: here, a project's state. */
const SHAPE = 3

describe("syntax colours of the immersive mode", () => {
  it("exist for the signature themes, and only for them", () => {
    const signature = Object.keys(registry).filter(
      (name) => registry[name].signature
    )
    expect(Object.keys(SYNTAX).sort()).toEqual(signature.sort())
  })

  it.each(Object.entries(SYNTAX))(
    "%s can be told from the ground and from the accent",
    (name, colors) => {
      const { tokens } = registry[name]
      const states = Object.values(colors)
      expect(new Set([...states, tokens.accent]).size).toBe(5)
      for (const color of states) {
        for (const ground of ["bg", "surface", "surface-hover"]) {
          expect(
            contrast(color, tokens[ground]),
            `${color} on ${ground}`
          ).toBeGreaterThanOrEqual(SHAPE)
        }
      }
    }
  )
})
