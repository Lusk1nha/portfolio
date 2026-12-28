import type { Gate } from "./tiers"

/**
 * What has to happen before the scene is on screen, and how much of the wait
 * each one tends to be. The bar only moves when one of them really happened.
 */
export const MILESTONES = {
  capability: 1,
  chunk: 4,
  compile: 3,
  build: 1,
  frame: 1,
} as const

export type Milestone = keyof typeof MILESTONES

/** Below this the boot would be a flash; it is a show. In milliseconds. */
export const BOOT_AT_LEAST = 900

/** After this the visitor gets the drawing instead of a longer wait. */
export const BOOT_AT_MOST = 12_000

/** Why the drawing is there in place of the scene. */
export type Reason = Gate | "timeout" | "failed" | "lost"

export type Boot =
  | { readonly phase: "booting"; readonly done: readonly Milestone[] }
  | { readonly phase: "running" }
  | { readonly phase: "drawing"; readonly reason: Reason }

export type BootEvent =
  | { readonly type: "reached"; readonly milestone: Milestone }
  | { readonly type: "gave-up"; readonly reason: Reason }

export const BOOTING: Boot = { phase: "booting", done: [] }

const total = Object.values(MILESTONES).reduce((sum, weight) => sum + weight, 0)

/** From 0 to 1, only out of what is done. */
export function progress(done: readonly Milestone[]): number {
  return done.reduce((sum, one) => sum + MILESTONES[one], 0) / total
}

/**
 * The scene runs once every milestone was reached. Whatever goes wrong, at any
 * moment, ends in the drawing, and from there nothing leads back.
 */
export function boot(state: Boot, event: BootEvent): Boot {
  if (state.phase === "drawing") return state
  if (event.type === "gave-up") {
    // A running scene can only be lost: a late timer has nothing to say.
    if (state.phase === "running" && event.reason === "timeout") return state
    return { phase: "drawing", reason: event.reason }
  }
  if (state.phase === "running" || state.done.includes(event.milestone)) {
    return state
  }
  const done = [...state.done, event.milestone]
  return progress(done) === 1
    ? { phase: "running" }
    : { phase: "booting", done }
}
