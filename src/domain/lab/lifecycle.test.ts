import { describe, expect, it } from "vitest"
import { IDLE, transition, type LifecycleEvent } from "./lifecycle"

const after = (...events: LifecycleEvent[]) => events.reduce(transition, IDLE)

describe("simulation lifecycle", () => {
  it("loads only when asked, then runs", () => {
    expect(IDLE.status).toBe("idle")
    expect(after("start").status).toBe("loading")
    expect(after("start", "ready").status).toBe("running")
  })

  it("rests out of view and comes back", () => {
    expect(after("start", "ready", "hidden").status).toBe("paused")
    expect(after("start", "ready", "hidden", "shown").status).toBe("running")
  })

  it("stays paused when the visitor paused it", () => {
    const state = after("start", "ready", "toggle", "hidden", "shown")
    expect(state.status).toBe("paused")
    expect(transition(state, "toggle").status).toBe("running")
  })

  it("cannot run after failing", () => {
    expect(after("start", "fail", "ready", "toggle").status).toBe("failed")
  })

  it("ignores events before it starts", () => {
    expect(after("ready", "toggle", "shown")).toEqual(IDLE)
  })
})
