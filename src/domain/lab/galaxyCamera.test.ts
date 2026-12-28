import { describe, expect, it } from "vitest"
import type { Vector } from "./camera"
import { galaxyCamera, onPlane } from "./galaxyCamera"

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** Where a world point lands on the picture. */
function project(point: Vector, seconds: number, aspect: number) {
  const { eye, right, up, forward, lens } = galaxyCamera(seconds, aspect)
  const p: Vector = [point[0] - eye[0], point[1] - eye[1], point[2] - eye[2]]
  const depth = dot(p, forward)
  return {
    x: (dot(p, right) * lens[0]) / depth,
    y: (dot(p, up) * lens[1]) / depth,
  }
}

describe("galaxy camera", () => {
  it.each([0, 5, 9, 30, 500])("puts a click back where it was, at %is", (s) => {
    const point = { x: 0.3, y: -0.2 }
    const landed = project(onPlane(galaxyCamera(s, 1.6), point), s, 1.6)

    expect(landed.x).toBeCloseTo(point.x)
    expect(landed.y).toBeCloseTo(point.y)
  })

  it.each([0.5, 1.6, 2.4])("sees both galaxies on a %f screen", (aspect) => {
    for (const galaxy of [
      [-150, -50, 0],
      [150, 50, 0],
    ] as Vector[]) {
      const { x, y } = project(galaxy, 7, aspect)
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1)
    }
  })

  it("never jumps between shots", () => {
    for (let s = 0; s < 70; s += 0.05) {
      const [a, b] = [galaxyCamera(s, 1.6).eye, galaxyCamera(s + 0.05, 1.6).eye]
      expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])).toBeLessThan(8)
    }
  })
})
