import { GRAIN, GRAINS } from "@/domain/motion/dust"
import { DOTS, DUST_FRAGMENT, DUST_VERTEX, SCREEN, SKY } from "./shaders"

/** The shadow is this much wider than the horizon: its gravity catches light. */
export const SHADOW = 2.6

/** One picture of the hole. Places are in CSS pixels, from the bottom left. */
export interface HoleFrame {
  centre: { x: number; y: number }
  /** Radius of the horizon; the disc reaches twelve of these. */
  unit: number
  pointer: { x: number; y: number }
  lean: { x: number; y: number }
  time: number
  /** From 0 to 1: how much it glows after being fed. */
  flare: number
  /** Rectangles with text, four numbers each: the dots dim behind them. */
  quiet: Float32Array
  /** From 0 to 1, to fade the whole picture in. */
  shown: number
}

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
 * Draws a black hole in dots of the accent colour, and its dust. Where it sits
 * and when it moves is up to the caller. `null` without a graphics card.
 */
export function createDotHole(
  canvas: HTMLCanvasElement,
  grains: Float32Array,
  /** A dot takes this many CSS pixels. */
  cell: number
) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    failIfMajorPerformanceCaveat: true,
  })
  if (!gl) return null
  const sky = link(gl, SCREEN, SKY)
  const dots = link(gl, SCREEN, DOTS)
  const points = link(gl, DUST_VERTEX, DUST_FRAGMENT)
  if (!sky || !dots || !points) return null
  const levels = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, levels)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const frame = gl.createFramebuffer()

  const nothing = gl.createVertexArray()
  const cloud = gl.createVertexArray()
  gl.bindVertexArray(cloud)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, grains, gl.DYNAMIC_DRAW)
  const place = gl.getAttribLocation(points.program, "dust")
  gl.enableVertexAttribArray(place)
  gl.vertexAttribPointer(place, 3, gl.FLOAT, false, GRAIN * 4, 0)

  let size = { width: 0, height: 0, columns: 1, rows: 1, scale: 1 }
  let color = [0, 0, 0]
  let heat = 0

  return {
    /** Takes the size the canvas has now, and answers it. */
    resize() {
      const { width, height } = canvas.getBoundingClientRect()
      if (width !== size.width || height !== size.height) {
        const scale = Math.min(window.devicePixelRatio, 2)
        canvas.width = Math.round(width * scale)
        canvas.height = Math.round(height * scale)
        const columns = Math.ceil(width / cell)
        const rows = Math.ceil(height / cell)
        size = { width, height, columns, rows, scale }
        gl.bindTexture(gl.TEXTURE_2D, levels)
        const [r8, red, byte] = [gl.R8, gl.RED, gl.UNSIGNED_BYTE]
        gl.texImage2D(gl.TEXTURE_2D, 0, r8, columns, rows, 0, red, byte, null)
      }
      return size
    },

    /** Reads the colours of the theme again. */
    recolor() {
      const style = getComputedStyle(canvas)
      color = rgb(style.getPropertyValue("--accent").trim())
      const [r, g, b] = rgb(style.getPropertyValue("--bg").trim())
      heat = r + g + b < 1.5 ? 0.35 : 0
    },

    draw(frameNow: HoleFrame) {
      const { columns, rows, width, height, scale } = size
      const { centre, pointer, lean } = frameNow
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        levels,
        0
      )
      gl.viewport(0, 0, columns, rows)
      gl.useProgram(sky.program)
      gl.bindVertexArray(nothing)
      gl.uniform1f(sky.at("cell"), cell)
      gl.uniform2f(sky.at("centre"), centre.x, centre.y)
      gl.uniform1f(sky.at("unit"), frameNow.unit)
      gl.uniform2f(sky.at("pointer"), pointer.x, pointer.y)
      gl.uniform2f(sky.at("lean"), lean.x, lean.y)
      gl.uniform1f(sky.at("time"), frameNow.time)
      gl.uniform1f(sky.at("flare"), frameNow.flare)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      gl.useProgram(points.program)
      gl.bindVertexArray(cloud)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, grains)
      gl.uniform2f(points.at("size"), columns * cell, rows * cell)
      gl.drawArrays(gl.POINTS, 0, GRAINS)
      gl.disable(gl.BLEND)

      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, Math.round(width * scale), Math.round(height * scale))
      gl.useProgram(dots.program)
      gl.bindVertexArray(nothing)
      gl.uniform1f(dots.at("side"), cell * scale)
      gl.uniform1f(dots.at("scale"), scale)
      gl.uniform3f(dots.at("color"), color[0], color[1], color[2])
      gl.uniform1f(dots.at("heat"), heat)
      gl.uniform4fv(dots.at("quiet"), frameNow.quiet)
      gl.uniform1f(dots.at("shown"), frameNow.shown)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },

    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  }
}
