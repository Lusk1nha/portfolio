import { expect, it } from "vitest"
import type { Solid } from "@/domain/immersive/diorama"
import { footShade, glowShade, groundShade } from "./shade"

const UP = [0, 1, 0] as const
const crate: Solid = {
  part: "cache",
  shape: "box",
  at: [0, 0, 0],
  size: [2, 2, 2],
  tone: "body",
}

it("darkens the floor around what stands on it, and away from the light", () => {
  const shade = groundShade([crate])
  expect(shade([0, 0, 0], UP)).toBeLessThan(0.5)
  expect(shade([8, 0, 8], UP)).toBe(1)
  expect(shade([1.8, 0, 0], UP)).toBeLessThan(shade([-1.8, 0, 0], UP))
  expect(shade([0, 0, -1.8], UP)).toBeLessThan(shade([0, 0, 1.8], UP))
})

it("never goes black, however many shadows meet", () => {
  const crowd = groundShade(Array.from({ length: 9 }, () => crate))
  expect(crowd([0, 0, 0], UP)).toBeGreaterThan(0.2)
})

it("is not cast by what stands on something else", () => {
  expect(groundShade([{ ...crate, at: [0, 1, 0] }])([0, 0, 0], UP)).toBe(1)
})

it("gives the foot of a solid less light than its head", () => {
  const shade = footShade(crate)
  expect(shade([0, 0, 0], UP)).toBeLessThan(shade([0, 2, 0], UP))
})

it("tells the three sides of what glows apart", () => {
  const [top, front, side] = [UP, [0, 0, 1], [1, 0, 0]].map((normal) =>
    glowShade([0, 0, 0], normal as unknown as typeof UP)
  )
  expect(top).toBeGreaterThan(front)
  expect(front).toBeGreaterThan(side)
})
