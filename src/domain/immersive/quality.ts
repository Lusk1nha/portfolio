import type { Tier } from "./tiers"

export type SceneTier = Exclude<Tier, "0">

/** What a scene spends, from the first thing given up to the last. */
export interface Quality {
  /** Pixels drawn per CSS pixel, at most. */
  readonly dpr: number
  readonly bloom: boolean
  readonly particles: number
  readonly lights: number
}

export const QUALITY: Readonly<Record<SceneTier, Quality>> = {
  A: { dpr: 1.75, bloom: true, particles: 12_000, lights: 3 },
  B: { dpr: 1.5, bloom: true, particles: 5_000, lights: 3 },
  C: { dpr: 1, bloom: false, particles: 2_000, lights: 3 },
}

/** Frames a second each tier has to hold, or it gives something up. */
export const FLOOR: Readonly<Record<SceneTier, number>> = {
  A: 50,
  B: 50,
  C: 30,
}

/** One thing less each; a scene that has nothing of it skips the step. */
const CUTS: readonly ((quality: Quality) => Quality)[] = [
  (q) => ({ ...q, dpr: Math.min(q.dpr, 1.25) }),
  (q) => ({ ...q, dpr: Math.min(q.dpr, 1) }),
  (q) => ({ ...q, bloom: false }),
  (q) => ({ ...q, particles: Math.min(q.particles, 2_000) }),
  (q) => ({ ...q, lights: 1 }),
]

const same = (a: Quality, b: Quality) =>
  a.dpr === b.dpr &&
  a.bloom === b.bloom &&
  a.particles === b.particles &&
  a.lights === b.lights

/** How fast the average forgets: about the last half second. */
const MEMORY = 1 / 30

/** Slow frames in a row before giving something up, some at 60 a second. */
const PATIENCE = 45

/** Longer than this is a tab coming back, not a slow frame. */
const PAUSE = 250

export interface Governor {
  readonly quality: Quality
  /** Moving average of the time between frames, in milliseconds. */
  readonly average: number
  readonly slow: number
  readonly cut: number
}

export function govern(tier: SceneTier): Governor {
  return {
    quality: QUALITY[tier],
    average: 1000 / 60,
    slow: 0,
    cut: 0,
  }
}

/**
 * Counts one frame. Being slow has to last, and only a clearly good average
 * forgives it, so a scene on the edge does not flicker between two looks.
 * Nothing given up comes back in the same session.
 */
export function afterFrame(
  state: Governor,
  elapsed: number,
  floor: number
): Governor {
  if (elapsed > PAUSE) return state
  const average = state.average + (elapsed - state.average) * MEMORY
  const limit = 1000 / floor
  // While the average recovers from a hiccup, the good frames do not count.
  const late = average > limit && elapsed > limit
  const slow = late ? state.slow + 1 : average < limit * 0.9 ? 0 : state.slow
  if (slow < PATIENCE) return { ...state, average, slow }

  let { cut } = state
  while (cut < CUTS.length) {
    const quality = CUTS[cut++](state.quality)
    if (same(quality, state.quality)) continue
    // The lighter scene is judged by its own frames.
    return { quality, average: limit * 0.9, slow: 0, cut }
  }
  return { ...state, average, slow: 0, cut }
}
