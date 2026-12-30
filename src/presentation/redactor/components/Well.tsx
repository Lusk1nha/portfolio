import { type RefObject, useLayoutEffect, useRef } from "react"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import type { Well as WellHandle } from "../well/mountWell"

/** Its canvas is its own: one whose context was given up cannot draw again. */
function Canvas({
  handle,
  moving,
}: {
  handle: RefObject<WellHandle | null>
  moving: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    let well: WellHandle | undefined
    let left = false
    void import("../well/mountWell").then(({ mountWell }) => {
      if (left || !canvas.current) return
      well = mountWell(canvas.current, moving)
      handle.current = well
    })
    return () => {
      left = true
      handle.current = null
      well?.dispose()
    }
  }, [handle, moving])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none fixed inset-0 size-full"
    />
  )
}

export function Well({ handle }: { handle: RefObject<WellHandle | null> }) {
  const policy = useMotionPolicy()
  if (!policy?.scenery) return null
  return (
    <Canvas
      key={String(policy.animate)}
      handle={handle}
      moving={policy.animate}
    />
  )
}
