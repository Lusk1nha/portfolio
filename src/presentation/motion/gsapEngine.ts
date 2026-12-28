import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"
import type { MotionEngine } from "./engine"

gsap.registerPlugin(ScrollTrigger)

export const engine: MotionEngine = {
  smoothScroll() {
    const lenis = new Lenis({
      lerp: 0.09,
      syncTouch: false,
      anchors: true,
      allowNestedScroll: true,
    })

    // One clock: Lenis is driven by the GSAP ticker and reports to triggers.
    const tick = (seconds: number) => lenis.raf(seconds * 1000)
    lenis.on("scroll", ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return {
      pause: () => lenis.stop(),
      resume: () => lenis.start(),
      destroy() {
        gsap.ticker.remove(tick)
        lenis.destroy()
      },
    }
  },

  onFrame(callback) {
    const tick = () => callback()
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  },
}
