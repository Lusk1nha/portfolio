import { describe, expect, it } from "vitest"
import { dot } from "./camera"
import { presetsOf } from "./experiments"
import { MAX_RAYS } from "./constants/light"
import {
  calibratedRays,
  DIVE,
  gridFor,
  holeCamera,
  INNER,
  lightAt,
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

  it("drops stars from the outer half of the disc, or its edge, wherever it is tapped", () => {
    for (const y of [-0.9, -0.1, 0, 0.9]) {
      const { r } = onDisc(holeCamera(9, 1.6), { x: 0.4, y })
      expect(r).toBeGreaterThan(INNER)
      expect(r).toBeLessThanOrEqual(OUTER + 1)
    }
  })

  it("falls towards the horizon without ever reaching it", () => {
    let last = Infinity
    for (let s = 0; s <= DIVE; s += 0.25) {
      const distance = Math.hypot(...holeCamera(9, 1.6, undefined, s).eye)
      expect(distance).toBeGreaterThan(2)
      expect(distance).toBeLessThanOrEqual(last)
      last = distance
    }
    expect(last).toBeLessThan(2.1)
  })

  it("turns to look back at the sky on the way down", () => {
    const { eye, forward } = holeCamera(9, 1.6, undefined, DIVE)
    expect(dot(eye, forward)).toBeGreaterThan(0)
  })

  it("comes back from a dive in the dark", () => {
    expect(lightAt(null)).toBe(1)
    expect(lightAt(5)).toBe(1)
    expect(lightAt(DIVE)).toBeCloseTo(0)
    expect(lightAt(DIVE + 2)).toBe(1)
    const after = holeCamera(9, 1.6, undefined, DIVE + 0.01)
    expect(after).toEqual(holeCamera(9, 1.6))
  })
  it("never comes to rest on the way down", () => {
    const at = (s: number) => holeCamera(9, 1.6, undefined, s)
    for (let s = 1; s < DIVE - 0.5; s += 0.1) {
      const [from, to] = [at(s), at(s + 0.1)]
      const near = (camera: typeof from) =>
        Math.log(Math.hypot(...camera.eye) - 2)
      const turned = Math.acos(Math.min(dot(from.forward, to.forward), 1))
      // Either the hole comes closer or the view turns, by an amount one sees.
      expect(Math.abs(near(to) - near(from)) + turned).toBeGreaterThan(0.01)
    }
  })

  it("leaves the screen dark for less than half a second", () => {
    let dark = 0
    for (let s = 0; s < DIVE + 2; s += 0.01) if (lightAt(s) < 0.05) dark += 0.01
    expect(dark).toBeLessThan(0.5)
  })
})
