import { describe, expect, it } from "vitest"
import { afterFrame, FLOOR, govern, QUALITY, type Governor } from "./quality"

function run(state: Governor, elapsed: number, frames: number, floor = 50) {
  for (let i = 0; i < frames; i++) state = afterFrame(state, elapsed, floor)
  return state
}

/** Every different quality seen on the way down. */
function descent(state: Governor, floor: number) {
  const seen = [state.quality]
  for (let i = 0; i < 5000; i++) {
    state = afterFrame(state, 60, floor)
    if (state.quality !== seen.at(-1)) seen.push(state.quality)
  }
  return seen
}

describe("quality while running", () => {
  it("is left alone while frames are on time", () => {
    expect(run(govern("A"), 16.7, 5000).quality).toBe(QUALITY.A)
  })

  it("gives up sharpness, then bloom, then particles, then light", () => {
    expect(descent(govern("A"), FLOOR.A)).toEqual([
      { dpr: 1.75, bloom: true, particles: 12_000, lights: 3 },
      { dpr: 1.25, bloom: true, particles: 12_000, lights: 3 },
      { dpr: 1, bloom: true, particles: 12_000, lights: 3 },
      { dpr: 1, bloom: false, particles: 12_000, lights: 3 },
      { dpr: 1, bloom: false, particles: 2_000, lights: 3 },
      { dpr: 1, bloom: false, particles: 2_000, lights: 1 },
    ])
  })

  it("skips what a tier never had", () => {
    expect(descent(govern("C"), FLOOR.C)).toEqual([
      QUALITY.C,
      { ...QUALITY.C, lights: 1 },
    ])
  })

  it("never climbs back, however good the frames become", () => {
    const lower = run(govern("A"), 40, 200)
    expect(lower.quality).not.toEqual(QUALITY.A)
    expect(run(lower, 5, 5000).quality).toEqual(lower.quality)
  })

  it("forgives a hiccup and ignores a tab coming back", () => {
    const start = govern("A")
    expect(run(run(start, 40, 20), 16, 300).quality).toBe(QUALITY.A)
    expect(afterFrame(start, 60_000, 50)).toBe(start)
  })

  it("does not flicker around the limit", () => {
    let state = govern("A")
    let changes = 0
    for (let i = 0; i < 3000; i++) {
      const next = afterFrame(state, i % 2 ? 19 : 20, 50)
      if (next.quality !== state.quality) changes++
      state = next
    }
    expect(changes).toBe(0)
  })
})
