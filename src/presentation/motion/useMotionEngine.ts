import { useEffect } from "react"
import type { MotionEngine } from "./engine"

/** Waits for the page to finish loading and the main thread to be free. */
function whenIdle(task: () => void): () => void {
  let handle = 0
  const idle = window.requestIdleCallback ?? window.setTimeout
  const schedule = () => {
    handle = idle(task)
  }

  if (document.readyState === "complete") schedule()
  else window.addEventListener("load", schedule, { once: true })

  return () => {
    window.removeEventListener("load", schedule)
    ;(window.cancelIdleCallback ?? window.clearTimeout)(handle)
  }
}

/**
 * Runs `setup` with the animation engine, downloading it on first use, and
 * undoes it when `enabled` turns false or the component unmounts.
 */
export function useMotionEngine(
  enabled: boolean,
  setup: (engine: MotionEngine) => () => void
) {
  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    let undo: (() => void) | undefined

    const cancelIdle = whenIdle(() => {
      import("./gsapEngine").then(({ engine }) => {
        if (!cancelled) undo = setup(engine)
      })
    })

    return () => {
      cancelled = true
      cancelIdle()
      undo?.()
    }
  }, [enabled, setup])
}
