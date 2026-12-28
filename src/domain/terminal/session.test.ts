import { describe, expect, it } from "vitest"
import {
  createSession,
  sessionReducer,
  type SessionAction,
  type SessionState,
} from "./session"

const script = {
  command: "ls",
  output: [{ type: "output", content: "a" }] as const,
}

const run = (state: SessionState, ...actions: SessionAction[]) =>
  actions.reduce(sessionReducer, state)

const contents = (state: SessionState) => state.lines.map((l) => l.content)

describe("terminal session", () => {
  it("starts idle without a script", () => {
    expect(createSession([]).phase).toBe("idle")
  })

  it("types one character per tick, then prints the output", () => {
    const start = createSession([], script)
    const half = run(start, { type: "tick" })
    expect(half).toMatchObject({ phase: "playing", typed: 1 })

    const done = run(half, { type: "tick" })
    expect(done.phase).toBe("idle")
    expect(contents(done)).toEqual(["$ ls", "a"])
  })

  it("completes at once when skipped", () => {
    const done = run(createSession([], script), { type: "skip" })
    expect(done.phase).toBe("idle")
    expect(contents(done)).toEqual(["$ ls", "a"])
  })

  it("finishes the script before the visitor's own output", () => {
    const state = run(createSession([], script), {
      type: "print",
      lines: [{ type: "output", content: "mine" }],
    })
    expect(contents(state)).toEqual(["$ ls", "a", "mine"])
  })

  it("ignores ticks and skips when idle", () => {
    const idle = createSession([])
    expect(run(idle, { type: "tick" }, { type: "skip" })).toBe(idle)
  })

  it("clears the screen and gives every line its own id", () => {
    const state = run(createSession([{ type: "output", content: "hi" }]), {
      type: "print",
      lines: [{ type: "output", content: "hi" }],
    })
    expect(new Set(state.lines.map((l) => l.id)).size).toBe(2)
    expect(run(state, { type: "clear" }).lines).toEqual([])
  })
})
