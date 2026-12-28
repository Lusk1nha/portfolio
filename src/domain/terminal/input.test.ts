import { describe, expect, it } from "vitest"
import { complete, recall } from "./input"

describe("tab completion", () => {
  const names = ["clear", "contact", "cv", "help"]

  it("returns every command that starts with the input", () => {
    expect(complete("c", names)).toEqual(["clear", "contact", "cv"])
    expect(complete("HE", names)).toEqual(["help"])
    expect(complete("x", names)).toEqual([])
    expect(complete("", names)).toEqual([])
  })
})

describe("history", () => {
  const history = ["newest", "older"]

  it("walks back and stops at the oldest", () => {
    expect(recall(history, -1, "back")).toEqual({ index: 0, value: "newest" })
    expect(recall(history, 1, "back")).toEqual({ index: 1, value: "older" })
  })

  it("walks forward to an empty line", () => {
    expect(recall(history, 0, "forward")).toEqual({ index: -1, value: "" })
  })

  it("does nothing on an empty history", () => {
    expect(recall([], -1, "back")).toEqual({ index: -1, value: "" })
  })
})
