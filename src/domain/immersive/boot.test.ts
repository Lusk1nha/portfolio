import { describe, expect, it } from "vitest"
import {
  boot,
  BOOTING,
  type Boot,
  MILESTONES,
  type Milestone,
  progress,
  type Reason,
} from "./boot"

const ALL = Object.keys(MILESTONES) as Milestone[]
const reach = (state: Boot, ...milestones: Milestone[]) =>
  milestones.reduce<Boot>(
    (now, milestone) => boot(now, { type: "reached", milestone }),
    state
  )
const giveUp = (state: Boot, reason: Reason) =>
  boot(state, { type: "gave-up", reason })

describe("boot of the scene", () => {
  it("runs only after every milestone, in whatever order they come", () => {
    expect(reach(BOOTING, ...ALL.slice(0, -1)).phase).toBe("booting")
    expect(reach(BOOTING, ...ALL).phase).toBe("running")
    expect(reach(BOOTING, ...[...ALL].reverse()).phase).toBe("running")
  })

  it("does not count the same milestone twice", () => {
    const once = reach(BOOTING, "chunk")
    expect(reach(once, "chunk")).toBe(once)
  })

  it("measures progress by what is done, from nothing to everything", () => {
    expect(progress([])).toBe(0)
    expect(progress(ALL)).toBe(1)
    const steps = ALL.map((_, i) => progress(ALL.slice(0, i + 1)))
    expect([...steps].sort((a, b) => a - b)).toEqual(steps)
  })

  it.each<Reason>(["timeout", "failed", "lost", "no-webgl2", "less-motion"])(
    "%s while booting leads to the drawing, for good",
    (reason) => {
      const drawing = giveUp(reach(BOOTING, "chunk"), reason)
      expect(drawing).toEqual({ phase: "drawing", reason })
      expect(reach(drawing, ...ALL)).toBe(drawing)
      expect(giveUp(drawing, "failed")).toBe(drawing)
    }
  )

  it("can lose a running scene, but not to a timer that came late", () => {
    const running = reach(BOOTING, ...ALL)
    expect(giveUp(running, "timeout")).toBe(running)
    expect(giveUp(running, "lost")).toEqual({
      phase: "drawing",
      reason: "lost",
    })
    expect(giveUp(running, "less-motion").phase).toBe("drawing")
  })
})
