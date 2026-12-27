import type { MotionEngine } from "./engine"
import { useMotionEngine } from "./useMotionEngine"
import { useMotionPolicy } from "./useMotionPolicy"

const start = (engine: MotionEngine) => engine.smoothScroll()

/** Desktop only, and only while motion is on. Renders nothing. */
export function SmoothScroll() {
  useMotionEngine(useMotionPolicy()?.smoothScroll ?? false, start)
  return null
}
