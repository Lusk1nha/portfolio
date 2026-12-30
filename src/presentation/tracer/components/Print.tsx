import { type RefObject, useLayoutEffect, useRef } from "react"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import type { PrintHandle } from "../print/mountPrint"

/** The fingerprint, under everything and out of the way of the pointer. */
export function Print({ handle }: { handle: RefObject<PrintHandle | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const policy = useMotionPolicy()
  const animate = policy?.animate

  useLayoutEffect(() => {
    if (animate === undefined) return
    let left = false
    let print: PrintHandle | undefined
    void import("../print/mountPrint").then(({ mountPrint }) => {
      if (left || !canvas.current) return
      print = handle.current = mountPrint(canvas.current, animate)
    })
    return () => {
      left = true
      handle.current = null
      print?.dispose()
    }
  }, [handle, animate])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none fixed inset-0 size-full"
    />
  )
}
