import type { Camera } from "@/domain/lab/camera"
import {
  HOLES,
  RUNS,
  separation,
  SOURCES,
  type Universe,
} from "@/domain/lab/galaxy"
import type { SimulationEngine } from "@/domain/ports/SimulationEngine"
import {
  BLUR_FRAGMENT,
  FINAL_FRAGMENT,
  GAS_FRAGMENT,
  GAS_VERTEX,
  SCREEN_VERTEX,
  STAR_FRAGMENT,
  STAR_VERTEX,
} from "./shaders"

/** Bodies also drawn as clouds of gas. */
const GAS = 14_000

/** How wide a black hole bends light, in world units. */
const EINSTEIN = 20

interface Layer {
  readonly texture: WebGLTexture
  readonly frame: WebGLFramebuffer
  readonly width: number
  readonly height: number
}

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const logs = gl
      .getAttachedShaders(program)!
      .map((shader) => gl.getShaderInfoLog(shader))
    throw new Error([gl.getProgramInfoLog(program), ...logs].join("\n"))
  }
  const places = new Map<string, WebGLUniformLocation | null>()
  return {
    start: () => gl.useProgram(program),
    at(name: string) {
      if (!places.has(name)) {
        places.set(name, gl.getUniformLocation(program, name))
      }
      return places.get(name)!
    },
  }
}

/** Draws a universe: stars and gas in HDR, two sizes of glow, then the lens. */
export function createSky(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  }) as WebGL2RenderingContext | null
  if (!gl) throw new Error("no webgl2")
  if (
    !gl.getExtension("EXT_color_buffer_float") &&
    !gl.getExtension("EXT_color_buffer_half_float")
  ) {
    throw new Error("no hdr buffers")
  }

  const stars = compile(gl, STAR_VERTEX, STAR_FRAGMENT)
  const gas = compile(gl, GAS_VERTEX, GAS_FRAGMENT)
  const blur = compile(gl, SCREEN_VERTEX, BLUR_FRAGMENT)
  const final = compile(gl, SCREEN_VERTEX, FINAL_FRAGMENT)

  const positions = gl.createBuffer()
  const origins = gl.createBuffer()
  const bodies = gl.createVertexArray()
  const nothing = gl.createVertexArray()
  gl.blendFunc(gl.ONE, gl.ONE)

  let layers: Record<"stars" | "glow" | "glow2" | "haze" | "haze2", Layer>

  function layer(shrink: number): Layer {
    const width = Math.max(Math.ceil(canvas.width / shrink), 1)
    const height = Math.max(Math.ceil(canvas.height / shrink), 1)
    const texture = gl!.createTexture()
    const frame = gl!.createFramebuffer()
    gl!.bindTexture(gl!.TEXTURE_2D, texture)
    gl!.texStorage2D(gl!.TEXTURE_2D, 1, gl!.RGBA16F, width, height)
    for (const [name, value] of [
      [gl!.TEXTURE_MIN_FILTER, gl!.LINEAR],
      [gl!.TEXTURE_MAG_FILTER, gl!.LINEAR],
      [gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE],
      [gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE],
    ]) {
      gl!.texParameteri(gl!.TEXTURE_2D, name, value)
    }
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, frame)
    gl!.framebufferTexture2D(
      gl!.FRAMEBUFFER,
      gl!.COLOR_ATTACHMENT0,
      gl!.TEXTURE_2D,
      texture,
      0
    )
    return { texture, frame, width, height }
  }

  function into(target: Layer | null) {
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, target?.frame ?? null)
    gl!.viewport(
      0,
      0,
      target?.width ?? canvas.width,
      target?.height ?? canvas.height
    )
  }

  function sample(unit: number, { texture }: Layer) {
    gl!.activeTexture(gl!.TEXTURE0 + unit)
    gl!.bindTexture(gl!.TEXTURE_2D, texture)
  }

  function soften(from: Layer, to: Layer, x: number, y: number) {
    into(to)
    sample(0, from)
    gl!.uniform2f(blur.at("stride"), x / to.width, y / to.height)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }

  return {
    resize(width: number, height: number) {
      canvas.width = width
      canvas.height = height
      for (const { texture, frame } of Object.values(layers ?? {})) {
        gl.deleteTexture(texture)
        gl.deleteFramebuffer(frame)
      }
      layers = {
        stars: layer(1),
        glow: layer(4),
        glow2: layer(4),
        haze: layer(16),
        haze2: layer(16),
      }
    },

    /** Makes room for a universe; its colours never change afterwards. */
    load({ origin }: Universe) {
      gl.bindVertexArray(bodies)
      gl.bindBuffer(gl.ARRAY_BUFFER, origins)
      gl.bufferData(gl.ARRAY_BUFFER, origin, gl.STATIC_DRAW)
      gl.enableVertexAttribArray(3)
      gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ARRAY_BUFFER, positions)
      gl.bufferData(gl.ARRAY_BUFFER, origin.length * 12, gl.DYNAMIC_DRAW)
      for (let axis = 0; axis < 3; axis++) {
        gl.enableVertexAttribArray(axis)
        gl.vertexAttribPointer(
          axis,
          1,
          gl.FLOAT,
          false,
          0,
          axis * origin.length * 4
        )
      }
    },

    draw({ state, sources }: SimulationEngine, camera: Camera) {
      const count = state.length / RUNS
      const { eye, right, up, forward, lens } = camera
      const basis = [...right, ...up, ...forward]
      // Cores passing close to each other set off a burst of new stars.
      const burst = Math.exp(-((separation(state) / 55) ** 2))

      gl.bindBuffer(gl.ARRAY_BUFFER, positions)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, state, 0, count * 3)

      const body = ({ start, at }: typeof stars, flux: number) => {
        start()
        gl.uniform3f(at("eye"), ...eye)
        gl.uniformMatrix3fv(at("basis"), false, basis)
        gl.uniform2f(at("lens"), ...lens)
        gl.uniform1f(at("flux"), flux)
        gl.uniform1f(at("burst"), burst)
      }

      gl.bindVertexArray(bodies)
      gl.enable(gl.BLEND)
      into(layers.stars)
      gl.clear(gl.COLOR_BUFFER_BIT)
      // The same total light whatever the count and the size of the screen.
      const height = canvas.height / 1000
      body(stars, (0.72 * 262_144 * height * height) / count)
      gl.uniform2f(stars.at("screen"), canvas.width, canvas.height)
      gl.drawArrays(gl.POINTS, SOURCES, count - SOURCES)
      gl.disable(gl.BLEND)

      gl.bindVertexArray(nothing)
      blur.start()
      soften(layers.stars, layers.glow, 0.5, 0)

      const clouds = Math.min(GAS, count - SOURCES)
      gl.bindVertexArray(bodies)
      gl.enable(gl.BLEND)
      body(gas, (0.018 * GAS) / clouds)
      gl.uniform2f(gas.at("screen"), layers.glow.width, layers.glow.height)
      gl.drawArrays(gl.POINTS, SOURCES, clouds)
      gl.disable(gl.BLEND)

      gl.bindVertexArray(nothing)
      blur.start()
      soften(layers.glow, layers.glow2, 0, 1)
      soften(layers.glow2, layers.glow, 1, 0)
      soften(layers.glow, layers.haze, 1, 0)
      soften(layers.haze, layers.haze2, 0, 1.6)
      soften(layers.haze2, layers.haze, 1.6, 0)
      soften(layers.haze, layers.haze2, 0, 1)
      soften(layers.haze2, layers.haze, 1, 0)

      const holes = new Float32Array(HOLES * 4)
      for (let h = 0; h < HOLES; h++) {
        const i = SOURCES - HOLES + h
        if (sources[i] === 0) continue
        const [x, y, z] = [right, up, forward].map((axis) =>
          axis.reduce(
            (sum, a, run) => sum + a * (state[count * run + i] - eye[run]),
            0
          )
        )
        if (z < 5) continue
        holes.set(
          [(x * lens[0]) / z, (y * lens[1]) / z, (EINSTEIN * lens[1]) / z, 1],
          h * 4
        )
      }

      into(null)
      final.start()
      sample(0, layers.stars)
      sample(1, layers.glow)
      sample(2, layers.haze)
      gl.uniform1i(final.at("stars"), 0)
      gl.uniform1i(final.at("glow"), 1)
      gl.uniform1i(final.at("haze"), 2)
      gl.uniformMatrix3fv(final.at("basis"), false, basis)
      gl.uniform2f(final.at("lens"), ...lens)
      gl.uniform4fv(final.at("holes"), holes)
      gl.uniform1f(final.at("exposure"), 1 + burst * 0.5)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

export type Sky = ReturnType<typeof createSky>
