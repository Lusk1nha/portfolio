import { describe, expect, it } from "vitest"
import { onPlanet, planetCamera } from "./planetCamera"

describe("planet camera", () => {
  it("finds the place facing the camera under the middle of the picture", () => {
    const camera = planetCamera(20, 1.6)
    const place = onPlanet(camera, { x: 0, y: 0 }, 0)!
    const distance = Math.hypot(...camera.eye)

    place.forEach((value, i) =>
      expect(value).toBeCloseTo(camera.eye[i] / distance)
    )
  })

  it("follows the ground as the planet turns", () => {
    const camera = planetCamera(20, 1.6)
    const [x, y] = onPlanet(camera, { x: 0, y: 0 }, 0)!
    const [turnedX, turnedY] = onPlanet(camera, { x: 0, y: 0 }, Math.PI)!

    expect(turnedX).toBeCloseTo(-x)
    expect(turnedY).toBeCloseTo(-y)
  })

  it("finds nothing beside the planet", () => {
    expect(onPlanet(planetCamera(20, 1.6), { x: 1, y: 1 }, 0)).toBeNull()
  })

  it.each([0.5, 1.6, 2.4])("sees all of it on a %f screen", (aspect) => {
    for (let s = 5; s < 100; s += 5) {
      const { eye, lens } = planetCamera(s, aspect)
      // Half the width of a sphere of radius one, seen from there.
      const half = 1 / Math.sqrt(Math.hypot(...eye) ** 2 - 1)
      expect(half * Math.min(...lens)).toBeLessThan(1)
    }
  })
})
