import type { Vector } from "./camera"

/** Engines pull four stars at once, so counts are multiples of this. */
export const LANES = 4

/**
 * Bodies heavy enough to pull. They come first in the state and pull each other
 * and every star; the stars are too light to pull back.
 */
export const SOURCES = 64

/** The last sources, weightless until a black hole is thrown. */
export const HOLES = 4

export const MIN_STARS = 16_384
export const MAX_STARS = 524_288

/** Sizes the visitor can ask for. */
export const PRESETS = [65_536, 262_144, 524_288] as const

/** Values per star in the state: x, y, z and the three velocities. */
export const RUNS = 6

const HALO_MASS = 95
const HALO_SOFTENING = 26 ** 2
/** All the clumps of one disc together. */
const DISC_MASS = 11
const CLUMP_SOFTENING = 12 ** 2
const HOLE_MASS = 70
const HOLE_SOFTENING = 7 ** 2

export interface Universe {
  /** `RUNS` runs of `count` values. */
  readonly state: Float32Array
  /** Two runs of `SOURCES` values: mass and softening squared. */
  readonly sources: Float32Array
  /** Per star: which galaxy (0 or 1) plus how far out it was born (0 to 1). */
  readonly origin: Float32Array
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

interface Galaxy {
  readonly at: Vector
  readonly velocity: Vector
  readonly radius: number
  /** Turn of the disc about the x axis, then about the y axis. */
  readonly tilt: readonly [number, number]
}

/** They fall towards each other off centre: a direct hit draws no tails. */
export const GALAXIES: readonly [Galaxy, Galaxy] = [
  {
    at: [-190, -85, 0],
    velocity: [0.42, 0, 0.02],
    radius: 115,
    tilt: [0.25, 0.15],
  },
  {
    at: [190, 85, 0],
    velocity: [-0.42, 0, -0.02],
    radius: 90,
    tilt: [-0.55, 0.35],
  },
]

function tilted([x, y, z]: Vector, [a, b]: Galaxy["tilt"]): Vector {
  const y1 = y * Math.cos(a) - z * Math.sin(a)
  const z1 = y * Math.sin(a) + z * Math.cos(a)
  return [
    x * Math.cos(b) + z1 * Math.sin(b),
    y1,
    z1 * Math.cos(b) - x * Math.sin(b),
  ]
}

/** Speed of a circular orbit in the disc plane, `r` from the core. */
function orbit(r: number, radius: number) {
  const disc = DISC_MASS * Math.min(r / radius, 1) ** 1.5
  return Math.sqrt(
    (HALO_MASS * r * r) / (r * r + HALO_SOFTENING) ** 1.5 +
      (disc * r * r) / (r * r + CLUMP_SOFTENING) ** 1.5
  )
}

export function seedGalaxies(count: number, seed = 7): Universe {
  const random = mulberry32(seed)
  const gaussian = () => random() + random() + random() - 1.5
  const state = new Float32Array(count * RUNS)
  const sources = new Float32Array(SOURCES * 2)
  const origin = new Float32Array(count)

  function put(i: number, galaxy: Galaxy, local: Vector, motion: Vector) {
    const at = tilted(local, galaxy.tilt)
    const velocity = tilted(motion, galaxy.tilt)
    for (let axis = 0; axis < 3; axis++) {
      state[count * axis + i] = galaxy.at[axis] + at[axis]
      state[count * (axis + 3) + i] = galaxy.velocity[axis] + velocity[axis]
    }
  }

  function putInDisc(i: number, galaxy: Galaxy, r: number, angle: number) {
    const speed = orbit(r, galaxy.radius)
    const drift = 0.035
    put(
      i,
      galaxy,
      [Math.cos(angle) * r, Math.sin(angle) * r, gaussian() * 3.2],
      [
        -Math.sin(angle) * speed + gaussian() * drift,
        Math.cos(angle) * speed + gaussian() * drift,
        gaussian() * drift,
      ]
    )
  }

  /** Two trailing arms; `spread` is how loosely a body keeps to one. */
  const arm = (r: number, radius: number, spread: number) =>
    Math.floor(random() * 2) * Math.PI -
    Math.log(r / radius + 0.12) * 2.1 +
    gaussian() * spread

  GALAXIES.forEach((galaxy, g) => {
    put(g, galaxy, [0, 0, 0], [0, 0, 0])
    sources[g] = HALO_MASS
    sources[SOURCES + g] = HALO_SOFTENING
  })

  const clumps = SOURCES - GALAXIES.length - HOLES
  for (let i = GALAXIES.length; i < SOURCES - HOLES; i++) {
    const galaxy = GALAXIES[i % 2]
    const r = galaxy.radius * (0.25 + 0.6 * random())
    putInDisc(i, galaxy, r, arm(r, galaxy.radius, 0.5))
    sources[i] = (DISC_MASS * 2) / clumps
    sources[SOURCES + i] = CLUMP_SOFTENING
  }

  for (let i = SOURCES - HOLES; i < SOURCES; i++) {
    state[i] = 1e5
    sources[SOURCES + i] = HOLE_SOFTENING
  }

  for (let i = SOURCES; i < count; i++) {
    const g = i % 5 < 3 ? 0 : 1
    const galaxy = GALAXIES[g]
    if (random() < 0.14) {
      // The bulge: a small round cloud, each star on its own orbit.
      const r = 1 + galaxy.radius * 0.16 * random() ** 1.6
      const angle = random() * Math.PI * 2
      const lift = random() * 2 - 1
      const flat = Math.sqrt(1 - lift * lift)
      const speed = orbit(r, galaxy.radius)
      put(
        i,
        galaxy,
        [
          Math.cos(angle) * flat * r,
          Math.sin(angle) * flat * r,
          lift * r * 0.7,
        ],
        [-Math.sin(angle) * speed, Math.cos(angle) * speed, 0]
      )
      origin[i] = g + 0.02
    } else {
      // Thinning out exponentially, and never past the edge.
      const reach = Math.min(-Math.log(1 - random() * 0.96) / 3.2, 1)
      const r = 3 + (galaxy.radius - 3) * reach
      const loose = random() < 0.62 ? 0.75 : 4
      putInDisc(i, galaxy, r, arm(r, galaxy.radius, loose))
      origin[i] = g + 0.05 + reach * 0.9
    }
  }
  return { state, sources, origin }
}

/** Distance between the two cores. */
export function separation(state: Float32Array) {
  const count = state.length / RUNS
  return Math.hypot(
    state[0] - state[1],
    state[count] - state[count + 1],
    state[count * 2] - state[count * 2 + 1]
  )
}

/** Halfway between the two cores. */
export function centreOf(state: Float32Array): Vector {
  const count = state.length / RUNS
  const middle = (axis: number) =>
    (state[count * axis] + state[count * axis + 1]) / 2
  return [middle(0), middle(1), middle(2)]
}

/**
 * Real halos lose orbital energy to the matter they plough through, which is
 * why galaxies merge. Ours are single points, so that drag is applied here.
 */
export function dragCores(state: Float32Array) {
  const count = state.length / RUNS
  const drag = 0.003 * Math.exp(-((separation(state) / 90) ** 2))
  for (let run = count * 3; run < count * RUNS; run += count) {
    const relative = ((state[run] - state[run + 1]) / 2) * drag
    state[run] -= relative
    state[run + 1] += relative
  }
}

/** Puts a black hole in one of the waiting slots, the oldest one first. */
export function launchHole(
  { state, sources }: Pick<Universe, "state" | "sources">,
  at: Vector,
  velocity: Vector,
  launched: number
) {
  const count = state.length / RUNS
  const i = SOURCES - HOLES + (launched % HOLES)
  for (let axis = 0; axis < 3; axis++) {
    state[count * axis + i] = at[axis]
    state[count * (axis + 3) + i] = velocity[axis]
  }
  sources[i] = HOLE_MASS
}

/** Stars that keep a step near `target` milliseconds, from one timed sample. */
export function calibratedCount(sample: number, sampleMs: number, target = 9) {
  const ideal = (sample * target) / Math.max(sampleMs, 0.01)
  const whole = Math.round(ideal / 8_192) * 8_192
  return Math.min(Math.max(whole, MIN_STARS), MAX_STARS)
}
