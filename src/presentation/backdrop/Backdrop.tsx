import { useEffect, useRef, type RefObject } from "react"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"

/**
 * Grid for everyone, and over it a black hole that sits on `home`. It comes
 * after the page is up, and stands still for those who prefer less motion.
 */
export function Backdrop({ home }: { home: RefObject<HTMLElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const policy = useMotionPolicy()
  const scenery = policy?.scenery ?? false
  const moving = policy?.animate ?? false

  useEffect(() => {
    if (!scenery) return
    let stop: (() => void) | undefined
    let left = false
    void import("./blackHole").then(({ mountBlackHole }) => {
      if (left || !canvas.current || !home.current) return
      stop = mountBlackHole(canvas.current, home.current, moving)
    })
    return () => {
      left = true
      stop?.()
    }
  }, [scenery, moving, home])

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="backdrop-grid absolute inset-0" />
      {scenery && (
        <canvas
          // A canvas whose context was given up cannot be drawn on again.
          key={String(moving)}
          ref={canvas}
          className="absolute inset-0 size-full"
        />
      )}
    </div>
  )
}
