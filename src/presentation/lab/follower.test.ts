import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { createFollower } from "./follower"

let clock = 0
beforeEach(() => {
  clock = 1000
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
  vi.spyOn(performance, "now").mockImplementation(() => clock)
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it("leaves the picture alone while the engine keeps up", () => {
  const picture = document.createElement("canvas")
  const follower = createFollower(picture)
  for (let i = 0; i < 20; i++) {
    follower.turn({ x: 0.02, y: 0 })
    clock += 16
    follower.shown({ x: 0.02, y: 0 })
    expect(picture.style.translate).toBe("")
  }
})

it("slides it along when the turn is late, and back once it is drawn", () => {
  const picture = document.createElement("canvas")
  const follower = createFollower(picture)
  follower.turn({ x: 0.05, y: 0 })
  clock += 100
  follower.turn({ x: 0.05, y: 0.04 })
  // Half of it: the picture is two units wide.
  expect(picture.style.translate).toBe("5.00% -2.00%")

  clock += 300
  follower.shown({ x: 0.05, y: 0 })
  expect(picture.style.translate).toBe("2.50% -2.00%")
  follower.shown({ x: 0.05, y: 0.04 })
  expect(picture.style.translate).toBe("")
})

it("never slides so far that nothing is left", () => {
  const picture = document.createElement("canvas")
  const follower = createFollower(picture)
  follower.turn({ x: 1, y: 0 })
  clock += 500
  follower.turn({ x: 1, y: 0 })
  expect(picture.style.translate).toBe("20.00% 0.00%")
})

it("slides after one quick drag too, once its picture is late", () => {
  const picture = document.createElement("canvas")
  const follower = createFollower(picture)
  follower.turn({ x: 0.2, y: 0 })
  expect(picture.style.translate).toBe("")

  clock += 60
  vi.advanceTimersByTime(60)
  expect(picture.style.translate).toBe("10.00% 0.00%")
})
