import { type RefObject, useLayoutEffect, useRef } from "react"
import { useImmersiveOpen } from "@/presentation/immersive/entry/useImmersive"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"

type Home = RefObject<HTMLElement | null>

/** Its canvas is its own: one whose context was given up cannot draw again. */
function BlackHole({ home, moving }: { home: Home; moving: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  // Stops before the canvas leaves the page: its observers would still fire.
  useLayoutEffect(() => {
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
  }, [moving, home])

  return <canvas ref={canvas} className="absolute inset-0 size-full" />
}

/**
 * Grid for everyone, and over it a black hole that sits on `home`. It comes
 * after the page is up, and stands still for those who prefer less motion.
 */
export function Backdrop({ home }: { home: Home }) {
  const policy = useMotionPolicy()
  // Behind the immersive mode it would only take the graphics card's time.
  const covered = useImmersiveOpen()
  const moving = policy?.animate ?? false

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="backdrop-grid absolute inset-0" />
      {policy?.scenery && !covered && (
        <BlackHole key={String(moving)} home={home} moving={moving} />
      )}
    </div>
  )
}
