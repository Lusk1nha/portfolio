import { useEffect, useRef } from "react"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"

const LETTERS = "abcdef0123456789ABCDEF_-"
const LASTS = 750

/** Text whose letters roll and settle from left to right when it changes. */
export function Scramble({ text }: { text: string }) {
  const animate = useMotionPolicy()?.animate ?? false
  const shown = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = shown.current!
    if (!animate) {
      element.textContent = text
      return
    }
    const before = element.textContent.length
    const start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const done = Math.min(1, Math.max(0, (now - start) / LASTS))
      const settled = Math.floor(done * text.length)
      const length = Math.round(before + (text.length - before) * done)
      const rolling = Array.from(
        { length: Math.max(0, length - settled) },
        () => LETTERS[Math.floor(Math.random() * LETTERS.length)]
      )
      element.textContent = text.slice(0, settled) + rolling.join("")
      if (done < 1) frame = requestAnimationFrame(step)
      else element.textContent = text
    })
    return () => cancelAnimationFrame(frame)
  }, [text, animate])

  return (
    <>
      <span ref={shown} aria-hidden />
      <span className="sr-only">{text}</span>
    </>
  )
}
