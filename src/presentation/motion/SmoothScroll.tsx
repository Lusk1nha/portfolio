import type { MotionEngine } from "./engine"
import { registerScroll } from "./scrollControl"
import { useMotionEngine } from "./useMotionEngine"
import { useMotionPolicy } from "./useMotionPolicy"

const start = (engine: MotionEngine) => {
  const scroll = engine.smoothScroll()
  registerScroll(scroll)
  return () => {
    registerScroll(null)
    scroll.destroy()
  }
}

/** Desktop only, and only while motion is on. Renders nothing. */
export function SmoothScroll() {
  useMotionEngine(useMotionPolicy()?.smoothScroll ?? false, start)
  return null
}
