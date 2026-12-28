import { expect, it } from "vitest"
import { createFrameRate } from "./frameRate"

it("reads frames per second, from the first whole second on", () => {
  const rate = createFrameRate()
  let now = 5000
  const run = (frames: number, gap: number) => {
    for (let i = 0; i < frames; i++) rate.tick((now += gap))
  }
  run(30, 1000 / 60)
  expect(rate.read()).toBe(0)
  run(60, 1000 / 60)
  expect(rate.read()).toBe(60)
  run(90, 1000 / 30)
  expect(rate.read()).toBe(30)
})
