import { around, createDust } from "@/domain/motion/dust"
import { createDotHole, SHADOW } from "./dotHole"
import { QUIET } from "./shaders"

/** A dot takes this many CSS pixels: small enough to draw, large enough to see. */
const CELL = 4

/** One grain of dust every this many pixels of the pointer's way. */
const EVERY = 2

/** Grains let go by a click or a tap. */
const HANDFUL = 260

/** The moment that is drawn when nothing may move. */
const STILL = 7

/**
 * A black hole in dots of the accent colour, over `home`. The pointer turns the
 * view and lets dust go, which falls in and feeds it. Elements marked with
 * `data-quiet` have text: the dots dim behind them. Returns how to stop it;
 * without a graphics card it does nothing.
 */
export function mountBlackHole(
  canvas: HTMLCanvasElement,
  home: HTMLElement,
  moving: boolean
): () => void {
  const dust = createDust()
  const painter = createDotHole(canvas, dust.grains, CELL)
  if (!painter) return () => {}

  let quiet = new Float32Array(QUIET * 4)
  let hole = { x: 0, y: 0, radius: 1 }
  const pointer = { x: -9999, y: -9999 }
  /** From -1 to 1 across the hero: where the visitor looks from. */
  const aim = { x: 0, y: 0 }
  const view = { x: 0, y: 0 }
  let flare = 0

  function measure() {
    const box = canvas.getBoundingClientRect()
    const { width } = painter!.resize()

    const place = home.getBoundingClientRect()
    const unit = Math.min(Math.max(width * 0.026, 27), 38)
    hole = {
      x: place.left + place.width / 2 - box.left,
      // Low enough to set behind what is under it.
      y: box.bottom - place.bottom + unit * 1.7,
      radius: unit * SHADOW,
    }
    quiet = new Float32Array(QUIET * 4).fill(-9999)
    canvas
      .closest("section")!
      .querySelectorAll("[data-quiet]")
      .forEach((element, i) => {
        const { left, right, top, bottom } = element.getBoundingClientRect()
        quiet.set(
          [
            left - box.left,
            box.bottom - bottom,
            right - box.left,
            box.bottom - top,
          ],
          i * 4
        )
      })
  }

  function draw(time: number, shown: number) {
    painter!.draw({
      centre: hole,
      unit: hole.radius / SHADOW,
      pointer,
      lean: {
        x: 0.2 + view.y * 0.24 + Math.sin(time * 0.21) * 0.025,
        y: -0.2 + view.x * 0.26 + Math.sin(time * 0.16) * 0.03,
      },
      time,
      flare,
      quiet,
      shown,
    })
  }

  let request = 0
  let last = 0
  let time = STILL
  const again = () => {
    if (!moving) draw(STILL, 1)
  }

  function loop(now: number) {
    request = requestAnimationFrame(loop)
    // Back from another tab, no time has passed here.
    const seconds = Math.min((now - last) / 1000, 0.05)
    last = now
    time += seconds
    const follow = 1 - Math.exp(-seconds * 3.2)
    view.x += (aim.x - view.x) * follow
    view.y += (aim.y - view.y) * follow
    flare = Math.min(
      flare * Math.exp(-seconds * 0.85) + dust.step(hole, seconds) * 0.02,
      1
    )
    const passed = Math.min((time - STILL) / 1.4, 1)
    draw(time, passed * passed * (3 - 2 * passed))
  }

  function scatter(x: number, y: number, vx: number, vy: number, wide: number) {
    const turn = Math.random() * Math.PI * 2
    const speed = Math.random() * wide
    const [cos, sin] = [Math.cos(turn) * speed, Math.sin(turn) * speed]
    dust.drop(x, y, vx + cos, vy + sin, 0.35 + Math.random() * 0.65)
  }

  /** Dust let go on the hole itself would be gone at once: it rings it instead. */
  function feed() {
    for (let i = 0; i < HANDFUL * 2; i++) {
      const turn = (i / HANDFUL) * Math.PI
      const far = hole.radius * (1.5 + Math.random() * 1.1)
      const x = hole.x + Math.cos(turn) * far
      const y = hole.y + Math.sin(turn) * far
      const { vx, vy } = around(hole, x, y, 0.75)
      scatter(x, y, vx, vy, 40)
    }
  }

  function burst(event: PointerEvent) {
    const box = canvas.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = box.bottom - event.clientY
    if (y < 0 || y > box.height) return
    // A control has a purpose of its own: one gesture, one thing.
    if ((event.target as Element).closest?.("a, button, input")) return
    if (Math.hypot(x - hole.x, y - hole.y) < hole.radius * 1.4) return feed()
    const { vx, vy } = around(hole, x, y, 0.8)
    for (let i = 0; i < HANDFUL; i++) scatter(x, y, vx, vy, 130)
  }

  function follow(event: PointerEvent) {
    const box = canvas.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = box.bottom - event.clientY
    const before = { ...pointer }
    pointer.x = x
    pointer.y = y
    aim.x = Math.min(Math.max((x / box.width) * 2 - 1, -1), 1)
    aim.y = Math.min(Math.max((y / box.height) * 2 - 1, -1), 1)
    if (y < 0 || y > box.height || before.x === -9999) return
    const way = Math.hypot(x - before.x, y - before.y)
    const count = Math.min(Math.ceil(way / EVERY), 60)
    const { vx, vy } = around(hole, x, y, 0.65)
    for (let i = 0; i < count; i++) {
      const t = i / count
      scatter(
        before.x + (x - before.x) * t,
        before.y + (y - before.y) * t,
        vx + (x - before.x) * 1.5,
        vy + (y - before.y) * 1.5,
        55
      )
    }
  }

  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(request)
    if (!entry.isIntersecting) return
    last = performance.now()
    request = requestAnimationFrame(loop)
  })
  const resized = new ResizeObserver(() => {
    measure()
    again()
  })
  const themed = new MutationObserver(() => {
    painter.recolor()
    again()
  })
  measure()
  painter.recolor()
  resized.observe(canvas)
  themed.observe(document.documentElement, { attributeFilter: ["data-theme"] })
  if (moving) {
    seen.observe(canvas)
    window.addEventListener("pointermove", follow, { passive: true })
    window.addEventListener("pointerdown", burst, { passive: true })
  }

  return () => {
    cancelAnimationFrame(request)
    seen.disconnect()
    resized.disconnect()
    themed.disconnect()
    window.removeEventListener("pointermove", follow)
    window.removeEventListener("pointerdown", burst)
    painter.dispose()
  }
}
