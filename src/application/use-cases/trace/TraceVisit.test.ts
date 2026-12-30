import { describe, expect, it } from "vitest"
import type { Tracer } from "@/domain/ports/Tracer"
import { TraceVisit } from "./TraceVisit"

const using = (trace: Tracer["trace"]) =>
  new TraceVisit({ trace, dispose: () => {} })
const file = new Blob(["{}"])
const problem = async (use: TraceVisit, blob: Blob = file) => {
  const result = await use.execute(blob, "m")
  return result.ok ? null : result.problem
}

describe("tracing a visit", () => {
  it("answers with a report", async () => {
    const dispatches = [
      { url: "https://a.example/", method: "GET", trails: [], unread: [] },
    ]
    const result = await using(async () => ({
      page: "https://a.example/",
      dispatches,
    })).execute(file, "m")
    expect(result.ok && result.report.site).toBe("a.example")
  })

  it("says what is wrong with a file", async () => {
    expect(await problem(using(async () => null))).toBe("not-har")
    const nothing = using(async () => ({ page: null, dispatches: [] }))
    expect(await problem(nothing)).toBe("empty")
    const broken = using(() => Promise.reject(new Error()))
    expect(await problem(broken)).toBe("engine")
    const huge = { size: 300 << 20 } as Blob
    expect(await problem(nothing, huge)).toBe("too-large")
  })
})
