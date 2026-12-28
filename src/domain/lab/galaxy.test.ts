import { describe, expect, it } from "vitest"
import {
  calibratedCount,
  fitWorld,
  HOLES,
  LANES,
  launchHole,
  MAX_BODIES,
  MIN_BODIES,
  PRESETS,
  seedGalaxies,
  WORLD,
} from "./galaxy"

const mass = (state: Float32Array) => {
  const count = state.length / 5
  return state.subarray(count * 4).reduce((sum, m) => sum + m, 0)
}

describe("galaxies", () => {
  it("start the same way every time", () => {
    expect(seedGalaxies(1024)).toEqual(seedGalaxies(1024))
  })

  it("weigh the same at any star count", () => {
    expect(mass(seedGalaxies(2048))).toBeCloseTo(mass(seedGalaxies(8192)), 0)
  })

  it("keeps the last slots weightless until a hole is thrown", () => {
    const state = seedGalaxies(1024)
    const slots = () => Array.from(state.subarray(1024 * 5 - HOLES))
    expect(slots()).toEqual([0, 0, 0, 0])

    launchHole(state, { x: 1, y: 2, vx: 3, vy: 4 }, 0)
    launchHole(state, { x: 1, y: 2, vx: 3, vy: 4 }, HOLES)
    expect(slots().filter((m) => m > 0)).toHaveLength(1)
  })

  it("centres the world in any box", () => {
    const { scale, x, y } = fitWorld(500, 500)
    expect(x + (WORLD.width / 2) * scale).toBeCloseTo(250)
    expect(y + (WORLD.height / 2) * scale).toBeCloseTo(250)
  })
})

describe("star calibration", () => {
  it("scales with the square root of the time to spare", () => {
    expect(calibratedCount(2048, 2.75)).toBe(4096)
  })

  it("stays inside what the engines take", () => {
    expect(calibratedCount(2048, 500)).toBe(MIN_BODIES)
    expect(calibratedCount(2048, 0)).toBe(MAX_BODIES)
  })

  it("offers only whole groups", () => {
    for (const count of [...PRESETS, calibratedCount(2048, 3.3)]) {
      expect(count % LANES).toBe(0)
    }
  })
})
