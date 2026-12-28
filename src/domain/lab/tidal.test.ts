import { describe, expect, it } from "vitest"
import { PIECE, PIECES, stepStar, throwStar, type Star } from "./tidal"

const after = (star: Star, seconds: number) => {
  let swallowed = 0
  for (let i = 0; i < seconds * 60; i++) {
    star = stepStar(star)
    swallowed += star.swallowed
  }
  return { star, swallowed }
}

/** Nearest and furthest piece still out there. */
const reach = ({ pieces }: Star) => {
  let near = Infinity
  let far = 0
  for (let i = 0; i < pieces.length; i += PIECE) {
    const r = Math.hypot(pieces[i], pieces[i + 1])
    if (r === 0) continue
    near = Math.min(near, r)
    far = Math.max(far, r)
  }
  return far - near
}

describe("a star near a black hole", () => {
  it("holds together while it is far", () => {
    const { star } = after(throwStar(19, 0, 1), 1)

    expect(star).toMatchObject({ torn: false, left: PIECES })
    expect(reach(star)).toBeLessThanOrEqual(2.001)
  })

  it("is drawn out into a stream once it is close", () => {
    const { star } = after(throwStar(19, 0, 1), 10)

    expect(star.torn).toBe(true)
    expect(reach(star)).toBeGreaterThan(8)
  })

  it("feeds the hole little by little, and no piece is lost on the way", () => {
    const { star, swallowed } = after(throwStar(19, 0, 1), 14)

    expect(star.left + swallowed).toBe(PIECES)
    expect(star.left).toBeGreaterThan(PIECES * 0.2)
    expect(swallowed).toBeGreaterThan(PIECES * 0.2)
  })

  it("falls the same way from any side", () => {
    const one = after(throwStar(19, 0, 1), 9).star.left
    const other = after(throwStar(19, 2, 1), 9).star.left

    expect(Math.abs(one - other)).toBeLessThan(PIECES * 0.01)
  })
})
