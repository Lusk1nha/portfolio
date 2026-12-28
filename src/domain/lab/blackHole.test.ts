import { describe, expect, it } from "vitest"
import { presetsOf } from "./experiments"
import {
  calibratedRays,
  gridFor,
  holeCamera,
  INNER,
  MAX_RAYS,
  onDisc,
  OUTER,
} from "./blackHole"

describe("black hole", () => {
  it.each([0.46, 1.6, 2.4])("fits its rays to a %f screen", (aspect) => {
    for (const rays of [...presetsOf("black-hole"), MAX_RAYS]) {
      const { width, height } = gridFor(rays, aspect)
      expect(width % 4).toBe(0)
      expect(width * height).toBeLessThanOrEqual(rays)
      expect(width * height).toBeGreaterThan(rays * 0.98)
      expect(Math.abs(width / height / aspect - 1)).toBeLessThan(0.04)
    }
  })

  it("sizes itself to the machine, within what memory holds", () => {
    expect(calibratedRays(65_536, 0.01)).toBe(MAX_RAYS)
    expect(calibratedRays(65_536, 1_000)).toBe(16_384)
    expect(calibratedRays(65_536, 9)).toBe(65_536)
  })

  it("drops stars into the disc wherever the picture is tapped", () => {
    for (const y of [-0.9, -0.1, 0, 0.9]) {
      const { r } = onDisc(holeCamera(9, 1.6), { x: 0.4, y })
      expect(r).toBeGreaterThan(INNER)
      expect(r).toBeLessThan(OUTER)
    }
  })
})
