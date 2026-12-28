/** Quiet this long, in milliseconds, and the next push is a new gesture. */
const REST = 160

/** The least time between two stops, about what the way there takes. */
const COOLDOWN = 700

/** Pushes smaller than this are a finger resting, not a gesture. */
const PUSH = 4

/**
 * Turns a wheel or a trackpad into single steps. A flick goes on sending events
 * long after the hand left: all of them are the same gesture, worth one stop.
 */
export function createWheel() {
  let last = -Infinity
  let moved = -Infinity
  return (delta: number, now: number): -1 | 0 | 1 => {
    const fresh = now - last > REST
    if (Math.abs(delta) < PUSH && fresh) return 0
    last = now
    if (!fresh || now - moved < COOLDOWN) return 0
    moved = now
    return delta > 0 ? 1 : -1
  }
}
