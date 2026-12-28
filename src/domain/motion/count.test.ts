import { describe, expect, it } from "vitest"
import { countAt, parseFigure } from "./count"

describe("parseFigure", () => {
  it("keeps what surrounds the number", () => {
    expect(parseFigure("~70%")).toEqual({ prefix: "~", value: 70, suffix: "%" })
    expect(parseFigure("5+")).toEqual({ prefix: "", value: 5, suffix: "+" })
  })

  it("refuses text with no number", () => {
    expect(parseFigure("evolving")).toBeNull()
  })
})

describe("countAt", () => {
  it("starts at zero, ends on the figure and slows down", () => {
    expect(countAt(70, 0)).toBe(0)
    expect(countAt(70, 1)).toBe(70)
    expect(countAt(70, 2)).toBe(70)
    expect(countAt(70, 0.5)).toBeGreaterThan(60)
  })
})
