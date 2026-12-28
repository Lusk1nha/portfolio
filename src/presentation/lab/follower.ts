import type { ScreenPoint } from "@/domain/lab/camera"

/** Milliseconds a turn may take to be seen before the page steps in. */
const LATE = 60

/** Share of the picture it slides at most: beyond it there is nothing. */
const REACH = 0.2

/**
 * Slides a picture along with the pointer while its engine is too slow to show
 * the turn, and takes the slide back as the turned pictures arrive. On an
 * engine that keeps up it does nothing.
 */
export function createFollower(picture: HTMLElement) {
  /** Turns asked for that are not on the screen yet. */
  let missing = { x: 0, y: 0 }
  let answered = 0
  let late = false
  let timer = 0

  const share = (value: number) =>
    `${(Math.min(Math.max(value / 2, -REACH), REACH) * 100).toFixed(2)}%`

  function place() {
    const idle = Math.abs(missing.x) + Math.abs(missing.y) < 1e-6
    if (idle) missing = { x: 0, y: 0 }
    picture.style.translate =
      idle || !late ? "" : `${share(missing.x)} ${share(-missing.y)}`
  }

  return {
    turn({ x, y }: ScreenPoint) {
      const now = performance.now()
      if (!missing.x && !missing.y) answered = now
      missing = { x: missing.x + x, y: missing.y + y }
      late ||= now - answered > LATE
      place()
      // A short drag may be over before its picture is late.
      window.clearTimeout(timer)
      if (!late) {
        timer = window.setTimeout(() => {
          late = performance.now() - answered >= LATE
          place()
        }, LATE)
      }
    },
    shown({ x, y }: ScreenPoint) {
      const now = performance.now()
      missing = { x: missing.x - x, y: missing.y - y }
      late = now - answered > LATE
      answered = now
      place()
    },
  }
}
