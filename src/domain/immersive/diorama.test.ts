import { describe, expect, it } from "vitest"
import { PROJECT_SLUGS } from "@/domain/content/slugs"
import { createDiorama, MOST_PROJECTS, type Solid } from "./diorama"
import { STATIONS, step } from "./stations"
import { createWheel } from "./wheel"

const sides = ({ at, size }: Solid) =>
  [
    [at[0] - size[0] / 2, at[0] + size[0] / 2],
    [at[1], at[1] + size[1]],
    [at[2] - size[2] / 2, at[2] + size[2] / 2],
  ] as const

const overlap = (a: Solid, b: Solid) =>
  sides(a).every(([low, high], axis) => {
    const [otherLow, otherHigh] = sides(b)[axis]
    return low < otherHigh - 1e-9 && otherLow < high - 1e-9
  })

describe("diorama", () => {
  const { solids } = createDiorama(PROJECT_SLUGS.length)

  it("has one thing to choose per project, and nothing else", () => {
    const chosen = solids.flatMap(({ project }) => project ?? [])
    expect(chosen).toEqual(PROJECT_SLUGS.map((_, i) => i))
  })

  it.each([1, PROJECT_SLUGS.length, MOST_PROJECTS])(
    "nothing stands inside something else with %i projects",
    (count) => {
      const { solids } = createDiorama(count)
      const clashes = solids.flatMap((a, i) =>
        solids
          .slice(i + 1)
          .flatMap((b) =>
            overlap(a, b) ? [`${a.part} ${a.at} × ${b.part} ${b.at}`] : []
          )
      )
      expect(clashes).toEqual([])
    }
  )

  it("stands on the floor", () => {
    const [floor, ...rest] = solids
    const [[left, right], , [back, front]] = sides(floor)
    for (const solid of rest) {
      const [x, y, z] = sides(solid)
      expect(y[0]).toBeGreaterThanOrEqual(0)
      expect(x[0]).toBeGreaterThanOrEqual(left)
      expect(x[1]).toBeLessThanOrEqual(right)
      expect(z[0]).toBeGreaterThanOrEqual(back)
      expect(z[1]).toBeLessThanOrEqual(front)
    }
  })

  it("refuses more projects than the pointer can look among", () => {
    expect(() => createDiorama(MOST_PROJECTS + 1)).toThrow(RangeError)
  })

  it("keeps every mark within the face it is on", () => {
    for (const { from, to } of solids.flatMap(({ marks = [] }) => marks)) {
      for (const axis of [0, 1]) {
        expect(from[axis]).toBeGreaterThanOrEqual(0)
        expect(to[axis]).toBeGreaterThan(from[axis])
        expect(to[axis]).toBeLessThanOrEqual(1)
      }
    }
  })
})

describe("stations", () => {
  it("each shows parts that exist", () => {
    const parts = new Set(createDiorama(7).solids.map(({ part }) => part))
    for (const station of STATIONS) {
      expect(station.parts.filter((part) => !parts.has(part))).toEqual([])
    }
  })

  it("walks one at a time and holds at the ends", () => {
    expect(step("boot", 1)).toBe("projects")
    expect(step("boot", -1)).toBe("boot")
    expect(step("contact", 1)).toBe("contact")
  })
})

describe("wheel", () => {
  it("makes one step of a flick that goes on for a second", () => {
    const wheel = createWheel()
    const steps = Array.from({ length: 60 }, (_, i) =>
      wheel(120 * 0.93 ** i, i * 16)
    )
    expect(steps.filter(Boolean)).toEqual([1])
  })

  it("takes the next gesture, either way, after the cooldown", () => {
    const wheel = createWheel()
    expect(wheel(100, 0)).toBe(1)
    expect(wheel(100, 300)).toBe(0)
    expect(wheel(-100, 1000)).toBe(-1)
  })

  it("ignores a finger that only rests", () => {
    expect(createWheel()(1, 0)).toBe(0)
  })
})
