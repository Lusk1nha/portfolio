import { describe, expect, it } from "vitest"
import type { Point, Solid } from "@/domain/immersive/diorama"
import {
  addBox,
  addCylinder,
  addMark,
  addTrail,
  createSurface,
  type Surface,
} from "./surface"

const lit = () => 1
const solid = (shape: Solid["shape"]): Solid => ({
  part: "cache",
  shape,
  at: [3, 0.5, -2],
  size: [2, 1, 2],
  tone: "body",
})

const pointsOf = (values: readonly number[]) =>
  Array.from(
    { length: values.length / 3 },
    (_, i) => values.slice(i * 3, i * 3 + 3) as unknown as Point
  )

/** Each triangle: its middle, and the way its winding makes it look. */
function trianglesOf({ positions }: Surface) {
  const points = pointsOf(positions)
  return Array.from({ length: points.length / 3 }, (_, i) => {
    const [a, b, c] = points.slice(i * 3, i * 3 + 3)
    const [u, v] = [b, c].map((p) => p.map((value, k) => value - a[k]))
    return {
      middle: a.map((value, k) => (value + b[k] + c[k]) / 3),
      looks: [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ],
    }
  })
}

const dot = (a: readonly number[], b: readonly number[]) =>
  a.reduce((sum, value, i) => sum + value * b[i], 0)

describe.each([
  ["box", addBox],
  ["cylinder", addCylinder],
] as const)("%s", (shape, add) => {
  const surface = createSurface()
  add(surface, solid(shape), lit)

  it("looks outwards everywhere, or it would not be drawn", () => {
    for (const { middle, looks } of trianglesOf(surface)) {
      const out = [middle[0] - 3, middle[1] - 1, middle[2] + 2]
      expect(dot(looks, out)).toBeGreaterThan(0)
    }
  })

  it("fills the size the table gives it, and no more", () => {
    const points = pointsOf(surface.positions)
    const extent = (axis: number) => {
      const values = points.map((point) => point[axis])
      return [Math.min(...values), Math.max(...values)]
    }
    ;[
      [2, 4],
      [0.5, 1.5],
      [-3, -1],
    ].forEach(([low, high], axis) => {
      expect(extent(axis)[0]).toBeCloseTo(low)
      expect(extent(axis)[1]).toBeCloseTo(high)
    })
  })

  it("has a normal of length one, a shade and a paint per corner", () => {
    const count = surface.positions.length / 3
    expect(surface.normals).toHaveLength(count * 3)
    expect(surface.shades).toHaveLength(count)
    expect(surface.paints).toHaveLength(count)
    for (const normal of pointsOf(surface.normals)) {
      expect(Math.hypot(...normal)).toBeCloseTo(1)
    }
  })
})

it("writes on a screen, and the screen on its solid", () => {
  const depthOf = (tone: "panel" | "text") => {
    const surface = createSurface()
    addMark(surface, solid("box"), { from: [0, 0], to: [1, 1], tone })
    return surface.positions[2]
  }
  expect(depthOf("panel")).toBeGreaterThan(-1)
  expect(depthOf("text")).toBeGreaterThan(depthOf("panel"))
})

it("lays dashes that face up and stay within the way", () => {
  const surface = createSurface()
  addTrail(surface, [
    [0, 0],
    [2, 0],
    [2, 3],
  ])
  for (const { looks } of trianglesOf(surface)) {
    expect(looks[1]).toBeGreaterThan(0)
  }
  for (const [x, , z] of pointsOf(surface.positions)) {
    expect(x).toBeGreaterThanOrEqual(0)
    expect(x).toBeLessThan(2.1)
    expect(z).toBeLessThanOrEqual(3)
  }
})
