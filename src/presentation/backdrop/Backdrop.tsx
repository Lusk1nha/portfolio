import { useCallback, useRef } from "react"
import type { MotionEngine } from "@/presentation/motion/engine"
import { useMotionEngine } from "@/presentation/motion/useMotionEngine"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import { mountShader } from "./shader"

/** Grid for everyone; the shader over it for a desktop with a fine pointer. */
export function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const enabled = useMotionPolicy()?.pointerEffects ?? false
  const setup = useCallback(
    (engine: MotionEngine) => mountShader(canvas.current!, engine.onFrame),
    []
  )
  useMotionEngine(enabled, setup)

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="backdrop-grid absolute inset-0" />
      {enabled && (
        <canvas
          ref={canvas}
          className="absolute inset-0 size-full [image-rendering:pixelated]"
        />
      )}
    </div>
  )
}
