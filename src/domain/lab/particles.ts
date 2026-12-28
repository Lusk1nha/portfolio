/** Particles hang together in strands of this length. */
export const STRAND = 8

export interface Bounds {
  readonly width: number
  readonly height: number
}

/** Where the pointer pushes; a radius of 0 pushes nothing. */
export interface Pointer {
  readonly x: number
  readonly y: number
  readonly radius: number
}

export const NO_POINTER: Pointer = { x: 0, y: 0, radius: 0 }

/** A small seeded generator, so both engines start from the same picture. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * State as four runs of `count` values: x, y, previous x, previous y. Strands
 * start in the upper half with a small random push.
 */
export function seedState(count: number, { width, height }: Bounds, seed = 1) {
  const random = mulberry32(seed)
  const state = new Float32Array(count * 4)
  let x = 0
  let y = 0

  for (let i = 0; i < count; i++) {
    if (i % STRAND === 0) {
      x = random() * width
      y = random() * height * 0.5
    }
    state[i] = x
    state[count + i] = y + (i % STRAND) * 3
    state[count * 2 + i] = x + random() - 0.5
    state[count * 3 + i] = state[count + i] + random() - 0.5
  }
  return state
}
