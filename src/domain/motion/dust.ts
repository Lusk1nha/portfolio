/**
 * Dust let go near a black hole, on the plane of the screen: it falls in
 * spirals, faster the closer it gets, until it is swallowed.
 */
export interface Hole {
  readonly x: number
  readonly y: number
  /** Radius of its shadow: what gets this close is gone. */
  readonly radius: number
}

/** Values per grain: place and how bright, then its two speeds. */
export const GRAIN = 5
export const GRAINS = 4_000

/**
 * Pull, in shadow radii per second squared at a distance of one. It weakens
 * more slowly than real gravity, or dust from afar would never arrive.
 */
const PULL = 16
/** Friction makes orbits shrink: without it dust would only swing by. */
const DRAG = 0.2
/** Light lost per second: what never falls in fades out. */
const FADE = 0.13

/**
 * The speeds that carry a grain around the hole: at a share of one it would
 * circle, below that it spirals in.
 */
export function around(
  { x, y, radius }: Hole,
  atX: number,
  atY: number,
  share: number
) {
  const [dx, dy] = [x - atX, y - atY]
  const far = Math.max(Math.hypot(dx, dy), radius)
  const speed = share * Math.sqrt((PULL * radius * far) / (far / radius) ** 1.5)
  return { vx: (dy / far) * speed, vy: (-dx / far) * speed }
}

export function createDust() {
  const grains = new Float32Array(GRAINS * GRAIN)
  let next = 0

  return {
    grains,
    /** Leaves one grain; the oldest makes room for it. */
    drop(x: number, y: number, vx: number, vy: number, glow = 1) {
      grains.set([x, y, glow, vx, vy], next * GRAIN)
      next = (next + 1) % GRAINS
    },
    /** Moves everything, and answers how many grains were swallowed. */
    step(hole: Hole, seconds: number) {
      let swallowed = 0
      const kept = Math.exp(-DRAG * seconds)
      for (let i = 0; i < grains.length; i += GRAIN) {
        if (grains[i + 2] <= 0) continue
        const x = (hole.x - grains[i]) / hole.radius
        const y = (hole.y - grains[i + 1]) / hole.radius
        const r = Math.hypot(x, y)
        if (r < 1) {
          grains[i + 2] = 0
          swallowed++
          continue
        }
        const pull = ((PULL * hole.radius) / r ** 1.5 / r) * seconds
        grains[i + 3] = (grains[i + 3] + x * pull) * kept
        grains[i + 4] = (grains[i + 4] + y * pull) * kept
        grains[i] += grains[i + 3] * seconds
        grains[i + 1] += grains[i + 4] * seconds
        grains[i + 2] -= FADE * seconds
      }
      return swallowed
    },
  }
}
