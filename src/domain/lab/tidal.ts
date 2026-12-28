/**
 * A star that falls towards a black hole, as thousands of pieces. Its own
 * gravity holds it round until the difference in pull between its near and far
 * side wins; from there every piece follows its own orbit, and the star is
 * drawn out into a stream.
 */

/** Values per piece: x, y and the two velocities, all in the disc's plane. */
export const PIECE = 4
export const PIECES = 5_000

/** Pull of the hole: gives the orbits their speed, in units of its mass. */
const GM = 81

/** How it is thrown, as shares of the speed of a round orbit. */
const ALONG = 0.95
const INWARDS = 0.8

/** Closer than this the hole pulls harder than the star holds. */
const TORN = 14

/** Nothing comes back from here. */
const LOST = 3.2

/**
 * Spread of speeds when the star breaks, per unit of distance from its middle:
 * the near side is left with too little to come back, the far side with more
 * than it had.
 */
const SPREAD = 0.9

/** Friction with the gas of the disc: it is what makes orbits decay. */
const FRICTION = 0.03

const STEP = 1 / 60
/** Orbits near the hole are fast: each step is taken in parts. */
const PARTS = 2

export interface Star {
  readonly pieces: Float32Array
  /** Pieces swallowed in the last step. */
  readonly swallowed: number
  readonly left: number
  readonly torn: boolean
}

/** The pull of the hole, by a formula that also has a last stable orbit. */
const pullAt = (r: number) => GM / ((r - 2) * (r - 2))

export function throwStar(r: number, angle: number, size: number): Star {
  const pieces = new Float32Array(PIECES * PIECE)
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  // Thrown inwards: it swings by close to the hole instead of orbiting it.
  const orbital = Math.sqrt(pullAt(r) * r)
  const [along, inwards] = [orbital * ALONG, orbital * INWARDS]
  for (let i = 0; i < PIECES; i++) {
    // The golden angle spreads them evenly; the root makes the middle denser.
    const away = size * ((i + 0.5) / PIECES) ** 0.8
    const turn = i * 2.399963
    pieces.set(
      [
        cos * r + Math.cos(turn) * away,
        sin * r + Math.sin(turn) * away,
        -sin * along - cos * inwards,
        cos * along - sin * inwards,
      ],
      i * PIECE
    )
  }
  return { pieces, swallowed: 0, left: PIECES, torn: false }
}

/** Moves the pieces in place, and tells what became of the star. */
export function stepStar(star: Star): Star {
  const { pieces } = star
  let { torn } = star
  if (!torn) {
    let x = 0
    let y = 0
    for (let i = 0; i < pieces.length; i += PIECE) {
      x += pieces[i]
      y += pieces[i + 1]
    }
    const r = Math.hypot(x, y) / PIECES
    torn = r < TORN
    if (!torn) {
      // Still whole: all of it moves as its centre does.
      const pull = (pullAt(r) / r / PIECES) * STEP
      for (let i = 0; i < pieces.length; i += PIECE) {
        pieces[i + 2] -= x * pull
        pieces[i + 3] -= y * pull
        pieces[i] += pieces[i + 2] * STEP
        pieces[i + 1] += pieces[i + 3] * STEP
      }
      return { ...star, swallowed: 0 }
    }
    const [ux, uy] = [x / PIECES / r, y / PIECES / r]
    for (let i = 0; i < pieces.length; i += PIECE) {
      const out =
        (pieces[i] - x / PIECES) * ux + (pieces[i + 1] - y / PIECES) * uy
      pieces[i + 2] -= uy * out * SPREAD
      pieces[i + 3] += ux * out * SPREAD
    }
  }

  const part = STEP / PARTS
  const kept = 1 - FRICTION * part
  let swallowed = 0
  let left = 0
  for (let i = 0; i < pieces.length; i += PIECE) {
    let x = pieces[i]
    let y = pieces[i + 1]
    if (x === 0 && y === 0) continue
    let vx = pieces[i + 2]
    let vy = pieces[i + 3]
    let r = 0
    for (let k = 0; k < PARTS; k++) {
      r = Math.sqrt(x * x + y * y)
      if (r < LOST) break
      const pull = (pullAt(r) / r) * part
      vx = (vx - x * pull) * kept
      vy = (vy - y * pull) * kept
      x += vx * part
      y += vy * part
    }
    if (r < LOST) {
      swallowed++
      x = y = 0
    } else left++
    pieces[i] = x
    pieces[i + 1] = y
    pieces[i + 2] = vx
    pieces[i + 3] = vy
  }
  return { pieces, swallowed, left, torn }
}
