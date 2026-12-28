import { describe, expect, it } from "vitest"
import { presetsOf } from "./experiments"
import type { Vector } from "./camera"
import { MAX_CELLS } from "./constants/planet"
import {
  calibratedCells,
  directionOf,
  mapFor,
  seedPlanet,
  sinceImpact,
  strike,
} from "./planet"

const SMALL = 2 * 128 * 128

describe("planet", () => {
  it("offers sizes that are exact maps", () => {
    for (const cells of presetsOf("planet")) {
      const { width, height } = mapFor(cells)
      expect(width * height).toBe(cells)
      expect(width % 4).toBe(0)
    }
  })

  it("sizes itself to the machine, within what memory holds", () => {
    expect(calibratedCells(131_072, 0.01)).toBe(MAX_CELLS)
    expect(calibratedCells(131_072, 1_000)).toBe(SMALL)
    expect(calibratedCells(131_072, 9)).toBe(131_072)
  })

  it("starts with land and sea, and rain that the sea gives back", () => {
    const { terrain, water, rain } = seedPlanet(SMALL)
    const land = terrain.filter((height) => height > 0).length / terrain.length

    expect(land).toBeGreaterThan(0.2)
    expect(land).toBeLessThan(0.8)
    expect(
      water.every((depth, i) => (terrain[i] < 0 ? depth > 0 : !depth))
    ).toBe(true)
    expect(rain.reduce((sum, x) => sum + x, 0)).toBeCloseTo(0, 3)
  })

  it("a meteor digs where it falls, raises a rim, and spares the rest", () => {
    const planet = seedPlanet(SMALL)
    const before = planet.terrain.slice()
    const at = directionOf(60, 70, planet)
    strike(planet, { at, radius: 0.12 })

    const change = (place: Vector) => {
      let best = 0
      let nearest = -1
      for (let i = 0; i < before.length; i++) {
        const [x, y, z] = directionOf(
          i % planet.width,
          Math.floor(i / planet.width),
          planet
        )
        const cos = x * place[0] + y * place[1] + z * place[2]
        if (cos > nearest) [nearest, best] = [cos, i]
      }
      return planet.terrain[best] - before[best]
    }
    expect(change(at)).toBeLessThan(0)
    // The rim is just outside: 0.126 radians are five columns or so.
    expect(change(directionOf(60, 75, planet))).toBeGreaterThan(0)
    expect(change([-at[0], -at[1], -at[2]])).toBe(0)
  })
})

describe("a falling rock", () => {
  it.each([1 / 60, 0.1, 0.5, 3])(
    "is seen at the moment it hits, with pictures %f s apart",
    (apart) => {
      let since = -1.3
      let pictures = 0
      while (since < 0) {
        since = sinceImpact(since, apart)
        pictures++
      }
      expect(since).toBe(0)
      // In real time: a slow machine does not make it fall slower.
      expect(pictures * apart - 1.3).toBeLessThan(apart * 1.01)
      expect(sinceImpact(since, apart)).toBe(apart)
    }
  )
})
