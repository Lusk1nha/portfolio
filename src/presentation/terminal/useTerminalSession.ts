import { useCallback, useEffect, useReducer } from "react"
import { MOTION } from "@/domain/motion/tokens"
import type { OutputLine } from "@/domain/terminal/command"
import {
  createSession,
  type Script,
  sessionReducer,
} from "@/domain/terminal/session"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"

/** A beat before the first keystroke, so the eye finds the cursor. */
const START_DELAY = 200

const SKIP_EVENTS = ["pointerdown", "keydown", "wheel", "touchstart"]

/**
 * The screen of a terminal that types `script` on its own. Any click, key or
 * scroll completes it at once, and so does reduced motion. Timers and listeners
 * only live while it is typing.
 */
export function useTerminalSession(
  intro: readonly OutputLine[],
  script: Script
) {
  const [state, dispatch] = useReducer(sessionReducer, undefined, () =>
    createSession(intro, script)
  )
  const animate = useMotionPolicy()?.animate
  const playing = state.phase === "playing"
  const typed = state.phase === "playing" ? state.typed : 0

  useEffect(() => {
    if (!playing || animate === undefined) return
    if (!animate) {
      dispatch({ type: "skip" })
      return
    }
    const id = window.setTimeout(
      () => dispatch({ type: "tick" }),
      typed === 0 ? START_DELAY : MOTION.keystroke
    )
    return () => window.clearTimeout(id)
  }, [playing, typed, animate])

  useEffect(() => {
    if (!playing) return
    const skip = () => dispatch({ type: "skip" })
    SKIP_EVENTS.forEach((event) =>
      window.addEventListener(event, skip, { passive: true })
    )
    return () =>
      SKIP_EVENTS.forEach((event) => window.removeEventListener(event, skip))
  }, [playing])

  const print = useCallback(
    (lines: readonly OutputLine[]) => dispatch({ type: "print", lines }),
    []
  )
  const clear = useCallback(() => dispatch({ type: "clear" }), [])

  return { state, print, clear }
}
