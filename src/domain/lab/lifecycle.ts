export type SimulationStatus =
  | "idle"
  | "loading"
  | "running"
  | "paused"
  | "failed"

export interface Lifecycle {
  readonly status: SimulationStatus
  /** Why it is paused: only a pause it chose itself is undone by itself. */
  readonly pausedBy?: "visitor" | "view"
}

export type LifecycleEvent =
  | "start"
  | "ready"
  | "toggle"
  | "hidden"
  | "shown"
  | "fail"

export const IDLE: Lifecycle = { status: "idle" }

const RUNNING: Lifecycle = { status: "running" }

export function transition(
  state: Lifecycle,
  event: LifecycleEvent
): Lifecycle {
  switch (state.status) {
    case "idle":
      return event === "start" ? { status: "loading" } : state
    case "loading":
      if (event === "ready") return RUNNING
      return event === "fail" ? { status: "failed" } : state
    case "running":
      if (event === "toggle") return { status: "paused", pausedBy: "visitor" }
      if (event === "hidden") return { status: "paused", pausedBy: "view" }
      return event === "fail" ? { status: "failed" } : state
    case "paused":
      if (event === "toggle") return RUNNING
      if (event === "shown" && state.pausedBy === "view") return RUNNING
      return event === "fail" ? { status: "failed" } : state
    case "failed":
      return state
  }
}
