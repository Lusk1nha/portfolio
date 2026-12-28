/** The universe both engines simulate, whatever size it is drawn at. */
export const WORLD = { width: 1000, height: 640 } as const

/** Engines pull on four bodies at once, so counts are multiples of this. */
export const LANES = 4

/** Slots at the end of the state, weightless until a black hole is thrown. */
export const HOLES = 4

export const MIN_BODIES = 1_024
export const MAX_BODIES = 8_192

/** Sizes the visitor can ask for. */
export const PRESETS = [2_048, 4_096, 8_192] as const

const CORE_MASS = 120
/** All stars of one galaxy together, so the motion is the same at any count. */
const DISC_MASS = 70
/** Added to squared distances, as both engines do. */
export const SOFTENING = 40
/** Nothing starts closer to a core than this: one step could not follow it. */
const HOLLOW = 14
const HOLE_MASS = 500

export interface Hole {
  readonly x: number
  readonly y: number
  readonly vx: number
  readonly vy: number
}

/** A small seeded generator, so both engines start from the same sky. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Where the two galaxies start. They fall towards each other off centre and
 * turn the same way as their orbit, which is what draws out long tails.
 */
const GALAXIES = [
  { x: 300, y: 190, vx: 0.36, vy: 0, radius: 85 },
  { x: 700, y: 450, vx: -0.36, vy: 0, radius: 65 },
]

/** Speed of a circular orbit under the softened pull. */
const orbit = (mass: number, r: number) =>
  Math.sqrt((mass * r * r) / (r * r + SOFTENING) ** 1.5)

/**
 * State as five runs of `count` values: x, y, velocity x, velocity y, mass.
 * The first two bodies are the galaxy cores; the last `HOLES` wait, massless.
 */
export function seedGalaxies(count: number, seed = 1) {
  const random = mulberry32(seed)
  const state = new Float32Array(count * 5)
  const put = (i: number, values: readonly number[]) =>
    values.forEach((value, run) => (state[count * run + i] = value))

  GALAXIES.forEach(({ x, y, vx, vy }, i) => put(i, [x, y, vx, vy, CORE_MASS]))

  const stars = count - GALAXIES.length - HOLES
  for (let s = 0; s < stars; s++) {
    const galaxy = GALAXIES[s % 2]
    // Denser towards the middle, never on top of the core.
    const spread = random() ** 1.3
    const r = HOLLOW + (galaxy.radius - HOLLOW) * spread
    const angle = random() * Math.PI * 2
    const speed = orbit(CORE_MASS + DISC_MASS * spread ** (1 / 1.3), r)
    put(GALAXIES.length + s, [
      galaxy.x + Math.cos(angle) * r,
      galaxy.y + Math.sin(angle) * r,
      galaxy.vx - Math.sin(angle) * speed,
      galaxy.vy + Math.cos(angle) * speed,
      (DISC_MASS * 2) / stars,
    ])
  }

  // Parked far away, where their own falling is never seen.
  for (let i = count - HOLES; i < count; i++) put(i, [-1e5, -1e5, 0, 0, 0])
  return state
}

/** Puts a black hole in one of the waiting slots, the oldest one first. */
export function launchHole(state: Float32Array, hole: Hole, launched: number) {
  const count = state.length / 5
  const i = count - HOLES + (launched % HOLES)
  const values = [hole.x, hole.y, hole.vx, hole.vy, HOLE_MASS]
  values.forEach((value, run) => (state[count * run + i] = value))
}

/** Fits the world inside a box of any shape, centred. */
export function fitWorld(width: number, height: number) {
  const scale = Math.max(width / WORLD.width, height / WORLD.height) * 1.05
  return {
    scale,
    x: (width - WORLD.width * scale) / 2,
    y: (height - WORLD.height * scale) / 2,
  }
}

/**
 * How many bodies keep a step near `target` milliseconds, from one timed
 * sample. All-pairs gravity costs the square of the count.
 */
export function calibratedCount(sample: number, sampleMs: number, target = 11) {
  const ideal = sample * Math.sqrt(target / Math.max(sampleMs, 0.05))
  const whole = Math.round(ideal / 256) * 256
  return Math.min(Math.max(whole, MIN_BODIES), MAX_BODIES)
}
