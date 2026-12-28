import { useRef, type PointerEvent } from "react"
import type { ScreenPoint } from "@/domain/lab/camera"
import type { Experiment } from "@/domain/lab/experiments"

/** Pixels a finger may slip and still be a tap. */
const SLIP = 8

/** Milliseconds of holding that give all the strength there is. */
export const FULL = 1100

function pointIn(
  element: HTMLElement,
  { clientX, clientY }: PointerEvent
): ScreenPoint {
  const box = element.getBoundingClientRect()
  return {
    x: ((clientX - box.left) / box.width) * 2 - 1,
    y: 1 - ((clientY - box.top) / box.height) * 2,
  }
}

interface Actions {
  launch(from: ScreenPoint, to: ScreenPoint, power: number): void
  turn(by: ScreenPoint): void
}

/**
 * What a pointer does over an experiment. Where dragging aims, letting go
 * throws towards that side. Where it turns the view, holding still gathers
 * strength instead, and letting go throws. `ring` marks the aim from the first
 * instant and, where the throw takes time to land, stays on the spot until it
 * does. The page moves it, so it answers at once however slow the engines are.
 */
export function useThrow(
  { gesture, lands }: Experiment,
  enabled: boolean,
  { launch, turn }: Actions
) {
  const ring = useRef<HTMLDivElement>(null)
  const press = useRef<{
    from: ScreenPoint
    last: ScreenPoint
    x: number
    y: number
    since: number
    turning: boolean
  }>(null)

  const mark = (state: "off" | "aiming" | "landing") => {
    if (!ring.current) return
    ring.current.dataset.mark = "off"
    // Read, so that landing twice in a row plays twice.
    void ring.current.offsetWidth
    ring.current.dataset.mark = state
  }

  const aimAt = ({ x, y }: ScreenPoint) => {
    ring.current?.style.setProperty("left", `${(x + 1) * 50}%`)
    ring.current?.style.setProperty("top", `${(1 - y) * 50}%`)
  }

  return {
    ring,
    /** Marks a throw made without a pointer. */
    markAt(point: ScreenPoint) {
      if (!lands) return
      aimAt(point)
      mark("landing")
    },
    handlers: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (!enabled || event.button !== 0) return
        const from = pointIn(event.currentTarget, event)
        const { clientX: x, clientY: y, timeStamp: since } = event
        press.current = { from, last: from, x, y, since, turning: false }
        if (gesture !== "turn") return
        aimAt(from)
        mark("aiming")
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const { current } = press
        if (!current || gesture !== "turn") return
        if (!current.turning) {
          const moved = Math.hypot(
            event.clientX - current.x,
            event.clientY - current.y
          )
          if (moved < SLIP) return
          current.turning = true
          event.currentTarget.setPointerCapture(event.pointerId)
          mark("off")
        }
        const point = pointIn(event.currentTarget, event)
        turn({ x: point.x - current.last.x, y: point.y - current.last.y })
        current.last = point
      },
      onPointerUp(event: PointerEvent<HTMLElement>) {
        const { current } = press
        press.current = null
        if (!current || current.turning) return
        mark(lands ? "landing" : "off")
        const power = Math.min((event.timeStamp - current.since) / FULL, 1)
        launch(current.from, pointIn(event.currentTarget, event), power)
      },
      onPointerCancel() {
        press.current = null
        mark("off")
      },
      // Holding a finger down is a gesture here, not a request for a menu.
      onContextMenu(event: React.MouseEvent) {
        if (press.current) event.preventDefault()
      },
    },
  }
}
