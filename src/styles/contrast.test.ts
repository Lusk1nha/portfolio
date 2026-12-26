import fs from "node:fs"
import { describe, expect, it } from "vitest"

/** WCAG 2.2 AA for body text. */
const AA = 4.5

/** Secondary text is small and monospaced, so it gets more than the minimum. */
const MUTED = 5.3

const css = fs.readFileSync("src/styles/themes.css", "utf-8")
const themes = [...css.matchAll(/\[data-theme="([^"]+)"\]\s*\{([^}]*)\}/g)].map(
  ([, name, body]) => ({
    name,
    color: Object.fromEntries(
      [...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [
        m[1],
        m[2],
      ])
    ) as Record<string, string>,
  })
)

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

describe("theme contrast", () => {
  it("finds every theme", () => expect(themes.length).toBe(29))

  it.each(themes)("$name meets WCAG AA", ({ color }) => {
    for (const [text, background] of PAIRS) {
      expect(
        contrast(color[text], color[background]),
        `${text} on ${background}`
      ).toBeGreaterThanOrEqual(text === "muted" ? MUTED : AA)
    }
  })
})
