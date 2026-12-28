import { describe, expect, it } from "vitest"
import { createGaze, DRAG, PARALLAX } from "./gaze"

/** Long enough for it to have caught up. */
const settle = (gaze: ReturnType<typeof createGaze>) => {
  for (let i = 0; i < 120; i++) gaze.tick(1000 / 60)
}

describe("the small turns of the camera", () => {
  it("leans with the mouse, never more than its share", () => {
    const gaze = createGaze()
    gaze.hover(9, -9)
    settle(gaze)
    expect(gaze.turn.yaw).toBeCloseTo(PARALLAX, 3)
    expect(gaze.turn.pitch).toBeCloseTo(PARALLAX, 3)
  })

  it("turns with the hand up to its limit, and comes back when let go", () => {
    const gaze = createGaze()
    gaze.grab(100, 100)
    gaze.drag(150, 100)
    settle(gaze)
    expect(gaze.turn.yaw).toBeLessThan(-3)

    gaze.drag(9000, 9000)
    settle(gaze)
    expect(Math.abs(gaze.turn.yaw)).toBeLessThanOrEqual(DRAG)
    expect(Math.abs(gaze.turn.pitch)).toBeLessThanOrEqual(DRAG)

    gaze.release()
    let last = Math.abs(gaze.turn.yaw)
    for (let i = 0; i < 120; i++) {
      gaze.tick(1000 / 60)
      const left = Math.abs(gaze.turn.yaw)
      // Always closer: it does not swing past the middle.
      expect(left).toBeLessThanOrEqual(last)
      last = left
    }
    expect(last).toBeLessThan(0.001)
  })

  it("does nothing for a hand that is not holding", () => {
    const gaze = createGaze()
    gaze.drag(500, 500)
    settle(gaze)
    expect(gaze.turn.yaw).toBe(0)
  })

  it("goes at the same pace whatever the frame rate", () => {
    const [fast, slow] = [createGaze(), createGaze()]
    for (const gaze of [fast, slow]) gaze.hover(1, 0)
    for (let i = 0; i < 12; i++) fast.tick(10)
    for (let i = 0; i < 3; i++) slow.tick(40)
    expect(fast.turn.yaw).toBeCloseTo(slow.turn.yaw, 6)
  })
})
