/*
 * The fingerprint behind the tool. It sits on whatever element is marked
 * `data-print-anchor`, fills up as the recording is read, and answers when
 * somebody received the marker. Now and then a light runs along a ridge and
 * leaves on its own: that is the trail.
 */
import { drawPrint, smooth, type Dot, type Print } from "./ridges"

export interface PrintHandle {
  /** How much of it is inked, from 0 to 1. */
  fill(share: number): void
  /** Somebody received the marker. */
  pulse(): void
  dispose(): void
}

interface Light {
  ridge: Dot[]
  at: number
  way: 1 | -1
  speed: number
  strong: boolean
}

interface Runaway {
  x: number
  y: number
  angle: number
  turn: number
  speed: number
  life: number
  walked: number
  tail: { x: number; y: number; light: number }[]
}

/** Smaller than this it is a mark next to a title: calm, and no runaways. */
const SMALL = 60
const LARGEST = 290
/** Seconds a wave takes to cross it. */
const WAVE = 1.4
/** The moment that is drawn when nothing may move. */
const STILL = 9

export function mountPrint(
  canvas: HTMLCanvasElement,
  moving: boolean
): PrintHandle {
  const context = canvas.getContext("2d")
  if (!context) return { fill() {}, pulse() {}, dispose() {} }
  const ink = context

  const between = (a: number, b: number) => a + Math.random() * (b - a)
  let print: Print = { ridges: [], radius: 0, gap: 0 }
  let anchor: HTMLElement | null = null
  let lights: Light[] = []
  let runaways: Runaway[] = []
  let waves: number[] = []
  let dust: { x: number; y: number; speed: number; time: number }[] = []
  let width = 0
  let height = 0
  let accent = ""
  let bright = ""
  let age = 0
  let next = 1.2
  let share = 1
  let shown = 1
  let touch = 0
  const pointer = { x: 0, y: 0, over: false }
  const lean = { x: 0, y: 0 }

  function recolor() {
    const style = getComputedStyle(document.documentElement)
    accent = style.getPropertyValue("--accent").trim()
    const [r = 0, g = 0, b = 0] = (
      getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) ?? []
    ).map(Number)
    const towards = r + g + b > 380 ? "#000" : "#fff"
    bright = `color-mix(in srgb, ${accent} 60%, ${towards})`
  }

  function resize() {
    const scale = Math.min(2, window.devicePixelRatio)
    if (width === window.innerWidth && height === window.innerHeight) return
    const wider = Math.abs(width - window.innerWidth) > 200
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = width * scale
    canvas.height = height * scale
    ink.setTransform(scale, 0, 0, scale, 0, 0)
    if (!wider) return
    const grains = Math.min(70, Math.floor((width * height) / 15000))
    dust = Array.from({ length: grains }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      speed: between(1, 5),
      time: between(0, 9),
    }))
  }

  /** Goes to the anchor of the screen that is open. */
  function follow() {
    const target = document.querySelector<HTMLElement>("[data-print-anchor]")
    if (target) {
      const { clientWidth, clientHeight } = target
      const radius = Math.round(
        Math.min(clientHeight / 2.16, clientWidth / 1.7, LARGEST)
      )
      if (radius > 12 && Math.abs(radius - print.radius) > 1) {
        print = drawPrint(radius)
        lights = []
        runaways = []
        waves = []
        if (target !== anchor) age = radius < SMALL ? 0.2 : 0
      }
    }
    anchor = target
  }

  function light(strong: boolean) {
    const { ridges, radius } = print
    const ridge = ridges[Math.floor(Math.random() * ridges.length)]
    if (!ridge) return
    const forward = Math.random() < 0.5
    lights.push({
      ridge,
      at: forward ? 0 : ridge.length - 1,
      way: forward ? 1 : -1,
      speed: between(26, 48) * (radius > 150 ? 1 : 0.8),
      strong,
    })
  }

  function runAway({ ridge, way, speed }: Light) {
    const last = ridge.at(way > 0 ? -1 : 0)
    const before = ridge.at(way > 0 ? -5 : 4)
    if (!last || !before || print.radius < SMALL || runaways.length > 4) return
    runaways.push({
      x: last.x,
      y: last.y,
      angle: Math.atan2(last.y - before.y, last.x - before.x),
      turn: (last.x < 0 ? 0.55 : -0.75) * between(0.5, 1.1),
      speed: speed * print.gap,
      life: 1,
      walked: 0,
      tail: [],
    })
  }

  function advance(seconds: number) {
    age += seconds
    next -= seconds
    const calm = print.radius < SMALL
    const towards = (rate: number) => 1 - Math.exp(-seconds * rate)
    shown += (share - shown) * towards(7)
    touch += ((pointer.over ? 1 : 0) - touch) * towards(6)
    lean.x += (pointer.x / width - 0.5 - lean.x) * towards(4)
    lean.y += (pointer.y / height - 0.5 - lean.y) * towards(4)

    if (next < 0 && age > 1.4) {
      light(!calm && Math.random() < 0.35)
      next = calm ? between(0.7, 1.4) : between(0.28, 0.75)
    }
    const fade = Math.exp(-seconds * 1.05)
    for (const ridge of print.ridges) for (const dot of ridge) dot.light *= fade

    lights = lights.filter((one) => {
      const from = Math.round(one.at)
      one.at += one.speed * one.way * seconds
      for (
        let i = from;
        one.way > 0 ? i <= one.at : i >= one.at;
        i += one.way
      ) {
        const dot = one.ridge[i]
        if (dot) dot.light = Math.max(dot.light, one.strong ? 1 : 0.62)
      }
      if (one.at >= 0 && one.at < one.ridge.length) return true
      if (one.strong) runAway(one)
      return false
    })

    const step = print.gap * 1.1
    for (const one of runaways) {
      one.life -= seconds * 0.4
      if (one.life > 0.25) {
        one.angle += one.turn * seconds
        one.x += Math.cos(one.angle) * one.speed * seconds
        one.y += Math.sin(one.angle) * one.speed * seconds
        one.walked += one.speed * seconds
        while (one.walked > step) {
          one.walked -= step
          one.tail.push({
            x: one.x - Math.cos(one.angle) * one.walked,
            y: one.y - Math.sin(one.angle) * one.walked,
            light: Math.min(1, (one.life - 0.2) * 2.2),
          })
        }
      }
      for (const dot of one.tail) dot.light *= Math.exp(-seconds * 1.35)
    }
    runaways = runaways.filter(({ life }) => life > -1.4)
    waves = waves.map((time) => time + seconds).filter((time) => time < WAVE)
    for (const grain of dust) {
      grain.time += seconds
      grain.y -= grain.speed * seconds
      if (grain.y < 0) grain.y = height
    }
  }

  function dot(x: number, y: number, size: number, alpha: number) {
    ink.globalAlpha = Math.min(1, Math.max(0, alpha))
    ink.beginPath()
    ink.arc(x, y, size, 0, Math.PI * 2)
    ink.fill()
  }

  function paint() {
    ink.clearRect(0, 0, width, height)
    ink.fillStyle = accent
    for (const { x, y, time } of dust) {
      dot(x, y, 0.8, 0.14 + 0.22 * Math.sin(time * 0.8) ** 2)
    }
    const box = anchor?.getBoundingClientRect()
    if (!box?.width || box.bottom < 0) return

    const { ridges, radius, gap } = print
    const base = gap * 0.235
    const large = width >= 1024 && radius > SMALL
    const cx = box.left + box.width / 2
    const cy = box.top + box.height / 2
    const shiftX = large ? lean.x * 14 : 0
    const shiftY = large ? lean.y * 14 : 0
    const fingerX = pointer.x - cx - shiftX
    const fingerY = pointer.y - cy - shiftY
    const strength = radius > 150 ? 0.5 : radius > SMALL ? 0.66 : 0.85
    const front = age * 1.15
    const top: [number, number, number, number][] = []

    for (const ridge of ridges) {
      for (const one of ridge) {
        const born = smooth((front - one.far) * 3.2)
        if (!born) continue
        // The edge of the entrance passes lit; the ink stays after it.
        let glow = Math.max(
          one.light,
          smooth(1 - Math.abs(front - one.far - 0.18) * 5) * 0.85
        )
        for (const time of waves) {
          const near = smooth(1 - Math.abs(time * 1.25 - one.far) * 6)
          glow = Math.max(glow, near * (1 - time / WAVE))
        }
        if (large && touch > 0.02) {
          const away = (one.x - fingerX) ** 2 + (one.y - fingerY) ** 2
          const near = Math.exp(-away / (radius * 0.2) ** 2)
          glow = Math.max(glow, touch * 0.75 * near)
        }
        const read = 0.3 + 0.7 * smooth((shown * 1.25 - one.far) * 6)
        const breath = 0.92 + 0.08 * Math.sin(age * 0.9 - one.far * 5)
        const x = cx + shiftX * (1 - one.far * 0.5) + one.x
        const y = cy + shiftY * (1 - one.far * 0.5) + one.y
        const size = base * (0.78 + one.ink * 0.34 + glow * 0.62) * born
        const alpha =
          (strength * one.ink * breath * read + glow * 0.7) * one.shape * born
        if (glow > 0.72) top.push([x, y, size, alpha])
        else dot(x, y, size, alpha)
      }
    }
    for (const { tail } of runaways) {
      for (const { x, y, light: glow } of tail) {
        if (glow < 0.03) continue
        // Gone before it reaches something to read.
        const free = large
          ? smooth((cx + x - box.left + 10) / 70)
          : smooth((box.bottom + 6 - cy - y) / 26)
        dot(cx + x, cy + y, base * (0.5 + glow * 0.95), glow * free)
      }
    }
    ink.fillStyle = bright
    for (const one of top) dot(...one)
  }

  // Phones need no more than this.
  const coarse = window.matchMedia("(pointer: coarse)").matches
  const gapBetweenFrames = 1000 / (coarse ? 30 : 60) - 2
  let request = 0
  let last = performance.now()
  function loop(now: number) {
    request = requestAnimationFrame(loop)
    if (now - last < gapBetweenFrames) return
    // By the clock: a slow device sees the same show, with fewer frames.
    let left = Math.min((now - last) / 1000, 0.5)
    last = now
    resize()
    follow()
    for (; left > 0; left -= 0.05) advance(Math.min(left, 0.05))
    paint()
  }

  /** One still picture, with a few ridges lit. */
  function still() {
    resize()
    follow()
    age = STILL
    shown = share
    print.ridges.forEach((ridge, n) => {
      if (n % 4 !== 2) return
      ridge.forEach((one, i) => {
        one.light = smooth(1 - Math.abs(i / ridge.length - 0.45) * 3) * 0.9
      })
    })
    paint()
  }
  const redraw = () => requestAnimationFrame(still)

  const onPointer = (event: PointerEvent) => {
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.over = event.pointerType === "mouse"
  }
  const onLeave = () => (pointer.over = false)

  function pulse() {
    waves.push(0)
    if (print.radius > SMALL) for (let i = 0; i < 5; i++) light(true)
  }
  const onPress = ({ clientX: x, clientY: y }: PointerEvent) => {
    const box = anchor?.getBoundingClientRect()
    if (!box || print.radius < SMALL) return
    const inside =
      x > box.left && x < box.right && y > box.top && y < box.bottom
    if (inside) pulse()
  }

  const changed = new MutationObserver(() => {
    recolor()
    if (!moving) redraw()
  })
  changed.observe(document.documentElement, { attributeFilter: ["data-theme"] })
  const reshaped = new ResizeObserver(redraw)

  recolor()
  if (moving) {
    request = requestAnimationFrame(loop)
    window.addEventListener("pointermove", onPointer, { passive: true })
    window.addEventListener("pointerdown", onPress, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
  } else {
    reshaped.observe(document.body)
    window.addEventListener("scroll", redraw, { passive: true })
  }

  return {
    fill(to) {
      share = to
      if (!moving) redraw()
    },
    pulse() {
      if (moving) pulse()
    },
    dispose() {
      cancelAnimationFrame(request)
      changed.disconnect()
      reshaped.disconnect()
      window.removeEventListener("pointermove", onPointer)
      window.removeEventListener("pointerdown", onPress)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("scroll", redraw)
    },
  }
}
