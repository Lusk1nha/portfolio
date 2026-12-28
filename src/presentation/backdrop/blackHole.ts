import { around, createDust, GRAIN, GRAINS } from "@/domain/motion/dust"
import { DOTS, DUST_FRAGMENT, DUST_VERTEX, QUIET, SCREEN, SKY } from "./shaders"

/** A dot takes this many CSS pixels: small enough to draw, large enough to see. */
const CELL = 4

/** The shadow is this much wider than the horizon: its gravity catches light. */
const SHADOW = 2.6

/** One grain of dust every this many pixels of the pointer's way. */
const EVERY = 2

/** Grains let go by a click or a tap. */
const HANDFUL = 260

/** The moment that is drawn when nothing may move. */
const STILL = 7

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

function link(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  const places = new Map<string, WebGLUniformLocation | null>()
  return {
    program,
    at(name: string) {
      if (!places.has(name)) {
        places.set(name, gl.getUniformLocation(program, name))
      }
      return places.get(name)!
    },
  }
}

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
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    failIfMajorPerformanceCaveat: true,
  })
  if (!gl) return () => {}
  const sky = link(gl, SCREEN, SKY)
  const dots = link(gl, SCREEN, DOTS)
  const points = link(gl, DUST_VERTEX, DUST_FRAGMENT)
  if (!sky || !dots || !points) return () => {}

  const levels = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, levels)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const frame = gl.createFramebuffer()

  const dust = createDust()
  const nothing = gl.createVertexArray()
  const cloud = gl.createVertexArray()
  gl.bindVertexArray(cloud)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, dust.grains, gl.DYNAMIC_DRAW)
  const place = gl.getAttribLocation(points.program, "dust")
  gl.enableVertexAttribArray(place)
  gl.vertexAttribPointer(place, 3, gl.FLOAT, false, GRAIN * 4, 0)

  let size = { width: 0, height: 0, columns: 1, rows: 1, scale: 1 }
  let color = [0, 0, 0]
  let heat = 0
  let quiet = new Float32Array(QUIET * 4)
  let hole = { x: 0, y: 0, radius: 1 }
  const pointer = { x: -9999, y: -9999 }
  /** From -1 to 1 across the hero: where the visitor looks from. */
  const aim = { x: 0, y: 0 }
  const view = { x: 0, y: 0 }
  let flare = 0

  function measure() {
    const box = canvas.getBoundingClientRect()
    const { width, height } = box
    const scale = Math.min(window.devicePixelRatio, 2)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    const columns = Math.ceil(width / CELL)
    const rows = Math.ceil(height / CELL)
    size = { width, height, columns, rows, scale }
    gl!.bindTexture(gl!.TEXTURE_2D, levels)
    const [r8, red, byte] = [gl!.R8, gl!.RED, gl!.UNSIGNED_BYTE]
    gl!.texImage2D(gl!.TEXTURE_2D, 0, r8, columns, rows, 0, red, byte, null)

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

  function recolor() {
    const style = getComputedStyle(canvas)
    color = rgb(style.getPropertyValue("--accent").trim())
    const [r, g, b] = rgb(style.getPropertyValue("--bg").trim())
    heat = r + g + b < 1.5 ? 0.35 : 0
  }

  function draw(time: number, shown: number) {
    const { columns, rows, width, height, scale } = size
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, frame)
    gl!.framebufferTexture2D(
      gl!.FRAMEBUFFER,
      gl!.COLOR_ATTACHMENT0,
      gl!.TEXTURE_2D,
      levels,
      0
    )
    gl!.viewport(0, 0, columns, rows)
    gl!.useProgram(sky!.program)
    gl!.bindVertexArray(nothing)
    gl!.uniform1f(sky!.at("cell"), CELL)
    gl!.uniform2f(sky!.at("centre"), hole.x, hole.y)
    gl!.uniform1f(sky!.at("unit"), hole.radius / SHADOW)
    gl!.uniform2f(sky!.at("pointer"), pointer.x, pointer.y)
    gl!.uniform2f(
      sky!.at("lean"),
      0.2 + view.y * 0.24 + Math.sin(time * 0.21) * 0.025,
      -0.2 + view.x * 0.26 + Math.sin(time * 0.16) * 0.03
    )
    gl!.uniform1f(sky!.at("time"), time)
    gl!.uniform1f(sky!.at("flare"), flare)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)

    gl!.enable(gl!.BLEND)
    gl!.blendFunc(gl!.ONE, gl!.ONE)
    gl!.useProgram(points!.program)
    gl!.bindVertexArray(cloud)
    gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, dust.grains)
    gl!.uniform2f(points!.at("size"), columns * CELL, rows * CELL)
    gl!.drawArrays(gl!.POINTS, 0, GRAINS)
    gl!.disable(gl!.BLEND)

    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null)
    gl!.viewport(0, 0, Math.round(width * scale), Math.round(height * scale))
    gl!.useProgram(dots!.program)
    gl!.bindVertexArray(nothing)
    gl!.uniform1f(dots!.at("side"), CELL * scale)
    gl!.uniform1f(dots!.at("scale"), scale)
    gl!.uniform3f(dots!.at("color"), color[0], color[1], color[2])
    gl!.uniform1f(dots!.at("heat"), heat)
    gl!.uniform4fv(dots!.at("quiet"), quiet)
    gl!.uniform1f(dots!.at("shown"), shown)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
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
    recolor()
    again()
  })
  measure()
  recolor()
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
    gl.getExtension("WEBGL_lose_context")?.loseContext()
  }
}
