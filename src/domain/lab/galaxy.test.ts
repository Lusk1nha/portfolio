import { describe, expect, it } from "vitest"
import { presetsOf } from "./experiments"
import { LANES, MAX_STARS, SOURCES } from "@/domain/lab/constants/gravity"
import {
  calibratedCount,
  centreOf,
  dragCores,
  HOLES,
  launchHole,
  MIN_STARS,
  RUNS,
  seedGalaxies,
} from "./galaxy"

const COUNT = 4_096

describe("galaxies", () => {
  it("start the same way every time", () => {
    expect(seedGalaxies(COUNT)).toEqual(seedGalaxies(COUNT))
  })

  it("pull with the same masses at any star count", () => {
    expect(seedGalaxies(COUNT).sources).toEqual(seedGalaxies(8_192).sources)
  })

  it("remember which galaxy each star came from", () => {
    const { origin, state } = seedGalaxies(COUNT)
    const sideOf = (i: number) => (state[i] < 0 ? 0 : 1)
    const stars = Array.from({ length: COUNT - SOURCES }, (_, i) => i + SOURCES)

    expect(stars.every((i) => Math.floor(origin[i]) === sideOf(i))).toBe(true)
  })

  it("keeps the last slots weightless until a hole is thrown", () => {
    const universe = seedGalaxies(COUNT)
    const slots = () =>
      Array.from(universe.sources.subarray(SOURCES - HOLES, SOURCES))
    expect(slots()).toEqual([0, 0, 0, 0])

    launchHole(universe, [1, 2, 0], [3, 4, 0], 0)
    // The fifth takes the place of the first.
    launchHole(universe, [1, 2, 0], [3, 4, 0], HOLES)
    expect(slots().filter((mass) => mass > 0)).toHaveLength(1)
  })

  it("start with nothing between them", () => {
    for (const at of centreOf(seedGalaxies(COUNT).state)) {
      expect(at).toBeCloseTo(0)
    }
  })

  it("slows the cores down without moving their common centre", () => {
    const { state } = seedGalaxies(COUNT)
    state[0] = state[1] = state[COUNT] = state[COUNT + 1] = 0
    const vx = COUNT * 3
    const momentum = state[vx] + state[vx + 1]
    const gap = Math.abs(state[vx] - state[vx + 1])
    dragCores(state)

    expect(state[vx] + state[vx + 1]).toBeCloseTo(momentum)
    expect(Math.abs(state[vx] - state[vx + 1])).toBeLessThan(gap)
    expect(state).toHaveLength(COUNT * RUNS)
  })
})

describe("star calibration", () => {
  it("grows with the time to spare", () => {
    expect(calibratedCount(32_768, 2.5, 10)).toBe(131_072)
  })

  it("stays inside what the engines take", () => {
    expect(calibratedCount(32_768, 500)).toBe(MIN_STARS)
    expect(calibratedCount(32_768, 0)).toBe(MAX_STARS)
  })

  it("offers only whole groups", () => {
    for (const count of [
      ...presetsOf("galaxies"),
      calibratedCount(32_768, 1.3),
    ]) {
      expect(count % LANES).toBe(0)
    }
  })
})
