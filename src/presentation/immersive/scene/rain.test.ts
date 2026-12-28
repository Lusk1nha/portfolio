import { describe, expect, it } from "vitest"
import { createDiorama } from "@/domain/immersive/diorama"
import { QUALITY } from "@/domain/immersive/quality"
import { columnsOf, ROWS } from "./rain"

describe("rain", () => {
  const [floor] = createDiorama(7).solids
  const [left, right] = [-0.5, 0.5].map((s) => floor.at[0] + s * floor.size[0])
  const back = floor.at[2] - floor.size[2] / 2
  const columns = columnsOf(300, floor)

  it("never falls on the floor, nor in front of it", () => {
    for (const { x, z } of columns) {
      expect(x < left || x > right || z < back).toBe(true)
      expect(z).toBeLessThan(floor.at[2] + 1)
    }
  })

  it("is only thinner with less of it: the same columns, all around", () => {
    const few = columnsOf(QUALITY.C.particles / ROWS, floor)
    expect(few).toEqual(columns.slice(0, few.length))
    const share = (of: typeof few, side: (x: number) => boolean) =>
      of.filter(({ x }) => side(x)).length / of.length
    for (const side of [
      (x: number) => x < left,
      (x: number) => x > right,
      (x: number) => x >= left && x <= right,
    ]) {
      expect(share(few, side)).toBeGreaterThan(0.15)
      expect(share(few, side)).toBeCloseTo(share(columns, side), 1)
    }
  })

  it("fills every tier to its last letter", () => {
    for (const { particles } of Object.values(QUALITY)) {
      expect(particles % ROWS).toBe(0)
    }
  })
})
