import { describe, expect, it } from "vitest"
import { STATIONS } from "@/domain/immersive/stations"
import { eyeOf, FOV } from "./pose"

describe.each(STATIONS)("camera of $id", (station) => {
  it.each([16 / 9, 1, 390 / 355, 390 / 700])(
    "fits its span in the shorter side at an aspect of %f",
    (aspect) => {
      const eye = eyeOf(station, aspect)
      const away = Math.hypot(...eye.map((v, i) => v - station.look[i]))
      const height = 2 * away * Math.tan((FOV * Math.PI) / 360)
      expect(Math.min(height, height * aspect)).toBeCloseTo(station.span)
    }
  )

  it("looks from the right, above and front, as the drawing does", () => {
    const eye = eyeOf(station, 1)
    const [x, y, z] = eye.map((v, i) => v - station.look[i])
    expect(x).toBeGreaterThan(0)
    expect(y).toBeCloseTo(x)
    expect(z).toBeCloseTo(x)
  })
})
