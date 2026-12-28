import { describe, expect, it } from "vitest"
import { dot, type Vector } from "./camera"
import { onPlanet, planetCamera } from "./planetCamera"

describe("planet camera", () => {
  it("finds the place that is under the point tapped", () => {
    const camera = planetCamera(20, 1.6)
    const { eye, right, up, forward, lens } = camera
    const place = onPlanet(camera, { x: 0.2, y: -0.3 }, 0)
    const ray: Vector = [
      place[0] - eye[0],
      place[1] - eye[1],
      place[2] - eye[2],
    ]
    const away = dot(ray, forward)

    expect(Math.hypot(...place)).toBeCloseTo(1)
    expect((dot(ray, right) / away) * lens[0]).toBeCloseTo(0.2)
    expect((dot(ray, up) / away) * lens[1]).toBeCloseTo(-0.3)
  })

  it("follows the ground as the planet turns", () => {
    const camera = planetCamera(20, 1.6)
    const [x, y] = onPlanet(camera, { x: 0, y: 0 }, 0)
    const [turnedX, turnedY] = onPlanet(camera, { x: 0, y: 0 }, Math.PI)

    expect(turnedX).toBeCloseTo(-x)
    expect(turnedY).toBeCloseTo(-y)
  })

  it("takes a throw beside the planet to the edge that is in sight", () => {
    const camera = planetCamera(20, 1.6)
    const place = onPlanet(camera, { x: 1, y: 1 }, 0)
    const eye = Math.hypot(...camera.eye)

    expect(Math.hypot(...place)).toBeCloseTo(1)
    // Not behind the horizon, and on the side that was tapped.
    expect(dot(place, camera.eye) / eye).toBeGreaterThan(1 / eye)
    expect(dot(place, camera.right)).toBeGreaterThan(0)
    expect(dot(place, camera.up)).toBeGreaterThan(0)
  })

  it.each([0.5, 1.6, 2.4])("stays close to it on a %f screen", (aspect) => {
    for (let s = 0; s < 100; s += 5) {
      const camera = planetCamera(s, aspect)
      expect(Math.hypot(...camera.eye)).toBeGreaterThan(1.3)
    }
  })

  it("goes around it when turned, never over the poles", () => {
    const before = planetCamera(20, 1.6).eye
    const { eye } = planetCamera(20, 1.6, { turn: Math.PI, lift: 9 })

    expect(Math.hypot(...eye)).toBeCloseTo(Math.hypot(...before))
    expect(Math.sign(eye[0])).toBe(-Math.sign(before[0]))
    expect(Math.hypot(eye[0], eye[1])).toBeGreaterThan(0.2)
  })
})
