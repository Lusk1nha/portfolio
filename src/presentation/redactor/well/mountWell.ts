/*
 * The home's black hole, driven by the tool: it glides to whatever element is
 * marked `data-well-anchor`, and eats what comes out of the text.
 */
import { around, createDust, GRAIN, GRAINS } from "@/domain/motion/dust"
import { createDotHole, SHADOW } from "@/presentation/backdrop/dotHole"
import { QUIET } from "@/presentation/backdrop/shaders"

export interface Well {
  /** Dust leaving a rectangle of the screen towards the hole. */
  burst(from: DOMRect, grains: number): void
  /** A ring of dust around it: it glows and throws jets. */
  feed(): void
  dispose(): void
}

/** The moment that is drawn when nothing may move. */
const STILL = 7

export function mountWell(canvas: HTMLCanvasElement, moving: boolean): Well {
  const dust = createDust()
  // Larger dots on a phone: fewer rays to trace in each frame.
  const cell = window.innerWidth < 600 ? 5 : 4
  const painter = createDotHole(canvas, dust.grains, cell)
  const nothing: Well = { burst() {}, feed() {}, dispose() {} }
  if (!painter) return nothing
  // The drawn stand-in gives way to the real one.
  document.documentElement.setAttribute("data-well", "")

  const hole = { x: 0, y: 0, unit: 1, radius: SHADOW }
  const pointer = { x: -9999, y: -9999 }
  const aim = { x: 0, y: 0 }
  const view = { x: 0, y: 0 }
  let placed = false
  let flare = 0
  let time = STILL

  const anchor = () => document.querySelector<HTMLElement>("[data-well-anchor]")

  function follow(target: HTMLElement, seconds: number) {
    const box = canvas.getBoundingClientRect()
    const to = target.getBoundingClientRect()
    // The disc reaches twelve units: it fills the anchor.
    const unit = Math.max(5, Math.min(to.width / 17, to.height / 9))
    const goal = {
      x: to.left + to.width / 2 - box.left,
      y: box.bottom - (to.top + to.height / 2),
      unit,
    }
    const k = placed && moving ? 1 - Math.exp(-seconds * 4) : 1
    placed = true
    hole.x += (goal.x - hole.x) * k
    hole.y += (goal.y - hole.y) * k
    hole.unit += (goal.unit - hole.unit) * k
    hole.radius = hole.unit * SHADOW
  }

  function quietAreas() {
    const box = canvas.getBoundingClientRect()
    const areas = new Float32Array(QUIET * 4).fill(-9999)
    let i = 0
    for (const element of document.querySelectorAll("[data-quiet]")) {
      const r = element.getBoundingClientRect()
      if (!r.width || i >= QUIET) continue
      areas.set(
        [
          r.left - box.left,
          box.bottom - r.bottom,
          r.right - box.left,
          box.bottom - r.top,
        ],
        i++ * 4
      )
    }
    return areas
  }

  function frame(seconds: number) {
    const target = anchor()
    if (!target) return
    painter!.resize()
    follow(target, seconds)
    if (moving) {
      time += seconds
      view.x += (aim.x - view.x) * seconds * 3
      view.y += (aim.y - view.y) * seconds * 3
      flare = Math.min(
        flare * Math.exp(-seconds * 0.85) + dust.step(hole, seconds) * 0.02,
        1
      )
      // With text to read, what is left of the dust leaves quickly.
      if (target.hasAttribute("data-well-calm")) {
        for (let i = 2; i < dust.grains.length; i += GRAIN) {
          dust.grains[i] -= seconds * 0.9
        }
      }
    }
    painter!.draw({
      centre: hole,
      unit: hole.unit,
      pointer,
      lean: {
        x: 0.2 + view.y * 0.2 + Math.sin(time * 0.21) * 0.025,
        y: -0.2 + view.x * 0.2 + Math.sin(time * 0.16) * 0.03,
      },
      time,
      flare,
      quiet: quietAreas(),
      shown: moving ? Math.min((time - STILL) / 1.2, 1) : 1,
    })
  }

  // Phones and 120 Hz screens need no more than this.
  const coarse = window.matchMedia("(pointer: coarse)").matches
  const gap = 1000 / (coarse ? 30 : 60) - 2
  let request = 0
  let last = performance.now()
  function loop(now: number) {
    request = requestAnimationFrame(loop)
    if (now - last < gap) return
    frame(Math.min((now - last) / 1000, 0.05))
    last = now
  }

  const onPointer = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    pointer.x = event.clientX - box.left
    pointer.y = box.bottom - event.clientY
    aim.x = (pointer.x / box.width) * 2 - 1
    aim.y = (pointer.y / box.height) * 2 - 1
  }

  // Without motion, one still picture each time the page changes shape.
  const redraw = () => requestAnimationFrame(() => frame(0))
  const changed = new MutationObserver(() => {
    painter.recolor()
    if (!moving) redraw()
  })
  changed.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  })
  const reshaped = new ResizeObserver(redraw)

  painter.recolor()
  if (moving) {
    request = requestAnimationFrame(loop)
    window.addEventListener("pointermove", onPointer, { passive: true })
  } else {
    reshaped.observe(document.body)
    window.addEventListener("scroll", redraw, { passive: true })
  }

  function drop(x: number, y: number, share: number, wide: number) {
    const { vx, vy } = around(hole, x, y, share)
    const turn = Math.random() * Math.PI * 2
    const speed = Math.random() * wide
    const glow = 0.5 + Math.random() * 0.5
    dust.drop(
      x,
      y,
      vx + Math.cos(turn) * speed,
      vy + Math.sin(turn) * speed,
      glow
    )
  }

  return {
    burst(from, grains) {
      if (!moving) return
      const box = canvas.getBoundingClientRect()
      for (let i = 0; i < grains; i++) {
        const x = from.left + Math.random() * from.width - box.left
        const y = box.bottom - from.top - Math.random() * from.height
        // Sent off towards the hole, curving: a stream the eye can follow.
        const [dx, dy] = [hole.x - x, hole.y - y]
        const toward = 0.55 + Math.random() * 0.5
        const turn = 0.25 + Math.random() * 0.35
        dust.drop(
          x,
          y,
          dx * toward - dy * turn,
          dy * toward + dx * turn,
          0.7 + Math.random() * 0.3
        )
      }
    },
    feed() {
      if (!moving) return
      for (let i = 0; i < Math.min(500, GRAINS); i++) {
        const turn = (i / 250) * Math.PI
        const far = hole.radius * (1.5 + Math.random() * 1.6)
        drop(
          hole.x + Math.cos(turn) * far,
          hole.y + Math.sin(turn) * far,
          0.72,
          40
        )
      }
    },
    dispose() {
      cancelAnimationFrame(request)
      changed.disconnect()
      reshaped.disconnect()
      window.removeEventListener("pointermove", onPointer)
      window.removeEventListener("scroll", redraw)
      painter.dispose()
      document.documentElement.removeAttribute("data-well")
    },
  }
}
