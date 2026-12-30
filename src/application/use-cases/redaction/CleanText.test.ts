import { describe, expect, it } from "vitest"
import type { Scanner } from "@/domain/ports/Scanner"
import { CleanText } from "./CleanText"

const scanner = (scan: Scanner["scan"]): Scanner => ({ scan, dispose() {} })

describe("CleanText", () => {
  it("answers a redaction", async () => {
    const found = scanner(async () => [
      { start: 0, end: 5, detector: "email", sure: true },
    ])
    const result = await new CleanText(found).execute("a@b.c done")
    expect(result.ok && result.redaction.output()).toBe("[EMAIL_1] done")
  })

  it("does not scan what cannot be cleaned", async () => {
    const never = scanner(() => Promise.reject(new Error("called")))
    expect(await new CleanText(never).execute("")).toEqual({
      ok: false,
      problem: "empty",
    })
  })

  it("answers a problem, never a half cleaned text, when the engine fails", async () => {
    const broken = scanner(() => Promise.reject(new Error("no wasm")))
    expect(await new CleanText(broken).execute("text")).toEqual({
      ok: false,
      problem: "engine",
    })
  })
})
