import { useEffect, useRef } from "react"
import { countAt, parseFigure } from "@/domain/motion/count"
import { MOTION } from "@/domain/motion/tokens"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"

/**
 * A figure that counts up the first time it scrolls into view. The final text is
 * what is rendered; a figure already on screen is left alone, so it never jumps
 * back to zero in front of the reader.
 */
export function CountUp({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const animate = useMotionPolicy()?.animate

  useEffect(() => {
    const element = ref.current
    const figure = parseFigure(children)
    if (!element || !figure || !animate) return

    let frame = 0
    let seenOffScreen = false
    const show = (value: number) => {
      element.textContent = `${figure.prefix}${value}${figure.suffix}`
    }

    const run = () => {
      const start = performance.now()
      const step = (now: number) => {
        const progress = (now - start) / MOTION.count
        show(countAt(figure.value, progress))
        if (progress < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        seenOffScreen = true
        return
      }
      observer.disconnect()
      if (seenOffScreen) run()
    })
    observer.observe(element)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      element.textContent = children
    }
  }, [children, animate])

  return (
    <span ref={ref} className="tabular-nums">
      {children}
    </span>
  )
}
