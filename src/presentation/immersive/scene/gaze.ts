/** The most the camera turns, in degrees: by itself, and pulled by a hand. */
export const PARALLAX = 2
export const DRAG = 12

/** Degrees per pixel at the start of a pull. */
const GRIP = 0.09

/** How soon it catches up, in milliseconds. It never goes past and back. */
const LAG = 140

interface Turn {
  yaw: number
  pitch: number
}

/** Follows the hand at first and gives less and less towards the end. */
const resist = (degrees: number) => DRAG * Math.tanh(degrees / DRAG)

/**
 * The small turns around a stop: a hint of depth where the mouse is, and a look
 * around while the hand holds on. Let go, it goes back to where the stop looks.
 */
export function createGaze() {
  const turn: Turn = { yaw: 0, pitch: 0 }
  const hover: Turn = { yaw: 0, pitch: 0 }
  let pull: { x: number; y: number; by: Turn } | null = null

  return {
    /** Degrees away from where the stop looks from. */
    turn: turn as Readonly<Turn>,
    /** Where the mouse is, from -1 to 1 either way; the middle is nothing. */
    hover(x: number, y: number) {
      hover.yaw = Math.min(Math.max(x, -1), 1) * PARALLAX
      hover.pitch = -Math.min(Math.max(y, -1), 1) * PARALLAX
    },
    grab(x: number, y: number) {
      pull = { x, y, by: { yaw: 0, pitch: 0 } }
    },
    drag(x: number, y: number) {
      if (!pull) return
      // The world follows the hand, so the camera goes the other way.
      pull.by.yaw = resist((pull.x - x) * GRIP)
      pull.by.pitch = resist((y - pull.y) * GRIP)
    },
    release() {
      pull = null
    },
    tick(passed: number) {
      const wanted = pull?.by ?? hover
      const share = 1 - Math.exp(-passed / LAG)
      turn.yaw += (wanted.yaw - turn.yaw) * share
      turn.pitch += (wanted.pitch - turn.pitch) * share
    },
  }
}
