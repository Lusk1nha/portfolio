import { describe, expect, it } from "vitest"
import { MAX_PARTICLES, particleCount } from "./budget"
import { LANES, STRAND } from "./particles"

const desktop = { cores: 16, finePointer: true, wide: true, offThread: true }

describe("particle budget", () => {
  it("gives a capable desktop the most", () => {
    expect(particleCount(desktop)).toBe(12_000)
    expect(particleCount({ ...desktop, cores: 4 })).toBe(8_000)
  })

  it("gives touch and narrow screens less", () => {
    expect(particleCount({ ...desktop, finePointer: false })).toBe(4_000)
    expect(particleCount({ ...desktop, wide: false })).toBe(4_000)
  })

  it("protects the main thread when there is no worker", () => {
    expect(particleCount({ ...desktop, offThread: false })).toBe(1_600)
  })

  it("always fills whole groups of strands and fits the engine", () => {
    for (const offThread of [true, false]) {
      for (const wide of [true, false]) {
        const count = particleCount({ ...desktop, offThread, wide })
        expect(count % (STRAND * LANES)).toBe(0)
        expect(count).toBeLessThanOrEqual(MAX_PARTICLES)
      }
    }
  })
})
