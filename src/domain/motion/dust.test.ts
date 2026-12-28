import { describe, expect, it } from "vitest"
import { around, createDust, GRAIN, GRAINS } from "./dust"

const hole = { x: 0, y: 0, radius: 100 }

const run = (dust: ReturnType<typeof createDust>, seconds: number) => {
  let swallowed = 0
  for (let i = 0; i < seconds * 60; i++) swallowed += dust.step(hole, 1 / 60)
  return swallowed
}

describe("dust near a black hole", () => {
  it("falls in, and is swallowed once", () => {
    const dust = createDust()
    dust.drop(300, 0, 0, 0)

    expect(run(dust, 6)).toBe(1)
    expect(run(dust, 6)).toBe(0)
  })

  it("goes around before it falls when thrown sideways", () => {
    const dust = createDust()
    const { vx, vy } = around(hole, 300, 0, 0.8)
    dust.drop(300, 0, vx, vy)
    let behind = false
    for (let i = 0; i < 300; i++) {
      dust.step(hole, 1 / 60)
      behind ||= dust.grains[0] < -100
    }

    expect(behind).toBe(true)
  })

  it("fades out when it never gets there", () => {
    const dust = createDust()
    dust.drop(90_000, 0, 0, 0)

    expect(run(dust, 9)).toBe(0)
    expect(dust.grains[2]).toBeLessThanOrEqual(0)
  })

  it("makes room by letting go of the oldest", () => {
    const dust = createDust()
    for (let i = 0; i <= GRAINS; i++) dust.drop(i, 0, 0, 0)

    expect(dust.grains).toHaveLength(GRAINS * GRAIN)
    expect(dust.grains[0]).toBe(GRAINS)
  })
})
