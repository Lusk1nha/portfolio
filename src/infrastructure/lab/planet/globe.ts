import type { Camera, Vector } from "@/domain/lab/camera"
import { reliefOf, type Planet } from "@/domain/lab/planet"
import { SUN } from "@/domain/lab/planetCamera"
import type { ErosionEngine } from "@/domain/ports/Engine"
import {
  compile,
  createGlow,
  createGrain,
  createLayers,
  createTexture,
  drawScreen,
  openGl,
  sample,
  SCREEN_VERTEX,
  type Program,
} from "../gl"
import {
  EJECTA_FRAGMENT,
  EJECTA_VERTEX,
  FINAL_FRAGMENT,
  GROUND_FRAGMENT,
  GROUND_VERTEX,
  PACK_FRAGMENT,
  TONE_FRAGMENT,
} from "./shaders"

/**
 * Corners around the ground: enough for mountains to show against the sky, and
 * no more than a picture this wide can show. They cost the same however small
 * the picture is, which slow graphics cards feel.
 */
const cornersFor = (width: number) =>
  Math.min(Math.max(Math.round((width * 0.7) / 128) * 128, 256), 1024)

/** Ground changes slowly: it is sent again once in this many frames. */
const GROUND_EVERY = 3

export interface Strike {
  readonly at: Vector
  readonly radius: number
  /** Simulated seconds since it hit; negative while still falling. */
  readonly since: number
}

/** Seconds a rock is seen falling. */
export const FALL = 1.3

/** Burning pieces thrown out of a crater, and how long the last ones fly. */
const PIECES = 2600
const FLIGHT = 4.5

export function createGlobe(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const gl = openGl(canvas)
  const pack = compile(gl, SCREEN_VERTEX, PACK_FRAGMENT)
  const ground = compile(gl, GROUND_VERTEX, GROUND_FRAGMENT)
  const final = compile(gl, SCREEN_VERTEX, FINAL_FRAGMENT)
  const ejecta = compile(gl, EJECTA_VERTEX, EJECTA_FRAGMENT)
  const tone = compile(gl, SCREEN_VERTEX, TONE_FRAGMENT)

  const surface = createLayers(gl, { ground: 1 }, true)
  const layers = createLayers(gl, { picture: 1 })
  const glow = createGlow(gl)

  const grain = createGrain(gl)

  const triangles = gl.createBuffer()
  let mesh = { across: 0, down: 0 }

  function weave(across: number) {
    if (across === mesh.across) return
    const down = across / 2
    mesh = { across, down }
    const corners = new Uint32Array(across * down * 6)
    for (let i = 0; i < across * down; i++) {
      const a = i + Math.floor(i / across)
      const b = a + across + 1
      corners.set([a, b, a + 1, a + 1, b, b + 1], i * 6)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangles)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW)
  }

  let terrain: WebGLTexture | null = null
  let water: WebGLTexture | null = null
  let map: WebGLTexture | null = null
  const mapFrame = gl.createFramebuffer()
  let size = { width: 0, height: 0 }
  let frames = 0

  function send(texture: WebGLTexture, values: Float32Array) {
    gl.bindTexture(gl.TEXTURE_2D, texture)
    const { width, height } = size
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      width,
      height,
      gl.RED,
      gl.FLOAT,
      values
    )
  }

  return {
    resize(width: number, height: number) {
      canvas.width = width
      canvas.height = height
      surface.resize(width, height)
      layers.resize(width, height)
      glow.resize(width, height)
      weave(cornersFor(width))
    },

    /** Makes room for a planet of this size. */
    load({ width, height }: Planet) {
      size = { width, height }
      frames = 0
      for (const texture of [terrain, water, map]) gl.deleteTexture(texture)
      terrain = createTexture(gl, gl.NEAREST, gl.REPEAT)
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, width, height)
      water = createTexture(gl, gl.NEAREST, gl.REPEAT)
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, width, height)
      map = createTexture(gl, gl.LINEAR, gl.REPEAT)
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR
      )
      gl.texStorage2D(gl.TEXTURE_2D, 7, gl.RGBA16F, width, height)
      gl.bindFramebuffer(gl.FRAMEBUFFER, mapFrame)
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        map,
        0
      )
    },

    draw(
      engine: ErosionEngine,
      { eye, right, up, forward, lens }: Camera,
      spin: number,
      seconds: number,
      age: number,
      strikes: readonly Strike[]
    ) {
      gl.activeTexture(gl.TEXTURE0)
      if (frames++ % GROUND_EVERY === 0) send(terrain!, engine.terrain)
      send(water!, engine.water)
      gl.bindFramebuffer(gl.FRAMEBUFFER, mapFrame)
      gl.viewport(0, 0, size.width, size.height)
      pack.start()
      sample(gl, pack, { terrain: terrain!, water: water! })
      gl.uniform1f(pack.at("relief"), reliefOf(size.width))
      drawScreen(gl)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, map)
      gl.generateMipmap(gl.TEXTURE_2D)

      const [c, s] = [Math.cos(spin), Math.sin(spin)]
      const turn = [c, s, 0, -s, c, 0, 0, 0, 1]
      const basis = [...right, ...up, ...forward]
      const marks = new Float32Array(32)
      const since = new Float32Array(8)
      strikes.forEach((strike, i) => {
        marks.set([...strike.at, strike.radius], i * 4)
        since[i] = strike.since
      })
      const inWorld = ([x, y, z]: Vector): Vector => [
        x * c - y * s,
        x * s + y * c,
        z,
      ]
      const rocks = new Float32Array(16)
      const trails = new Float32Array(12)
      strikes
        .filter((strike) => strike.since < 0)
        .slice(-4)
        .forEach(({ at, since, radius }, i) => {
          const place = inWorld(at)
          // It comes in at a slant, from the side of the camera.
          const come = place.map(
            (v, axis) => v * 0.55 + right[axis] * 0.8 + up[axis] * 0.45
          )
          const height = -since / FALL
          const point = (h: number) =>
            place.map((v, axis) => v + come[axis] * h * 1.5)
          rocks.set([...point(height), 0.6 + radius * 7], i * 4)
          trails.set(point(height + 0.8), i * 3)
        })

      const scene = (program: Program) => {
        const { at } = program
        grain(program)
        gl.uniform4fv(at("strikes"), marks)
        gl.uniform1fv(at("since"), since)
        gl.uniform4fv(at("rocks"), rocks)
        gl.uniform3f(at("eye"), ...eye)
        gl.uniform3f(at("sun"), ...SUN)
        gl.uniform2f(at("lens"), ...lens)
        gl.uniformMatrix3fv(at("basis"), false, basis)
        gl.uniformMatrix3fv(at("turn"), false, turn)
        gl.uniform1f(at("cloudTime"), seconds)
      }

      surface.into("ground")
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST)
      gl.enable(gl.CULL_FACE)
      ground.start()
      sample(gl, ground, { map: map! })
      scene(ground)
      gl.uniform2i(ground.at("mesh"), mesh.across, mesh.down)
      gl.uniform1f(ground.at("age"), age)
      gl.bindVertexArray(null)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangles)
      gl.drawElements(
        gl.TRIANGLES,
        mesh.across * mesh.down * 6,
        gl.UNSIGNED_INT,
        0
      )
      gl.disable(gl.CULL_FACE)

      ejecta.start()
      gl.uniform3f(ejecta.at("eye"), ...eye)
      gl.uniform2f(ejecta.at("lens"), ...lens)
      gl.uniformMatrix3fv(ejecta.at("basis"), false, basis)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      gl.depthMask(false)
      for (const { at, radius, since } of strikes) {
        if (since < 0 || since > FLIGHT) continue
        gl.uniform4f(ejecta.at("place"), ...inWorld(at), radius)
        gl.uniform1f(ejecta.at("after"), since)
        gl.drawArrays(gl.LINES, 0, PIECES * 2)
      }
      gl.depthMask(true)
      gl.disable(gl.BLEND)
      gl.disable(gl.DEPTH_TEST)

      layers.into("picture")
      final.start()
      sample(gl, final, { picture: surface.at("ground") })
      scene(final)
      gl.uniform3fv(final.at("trails"), trails)
      drawScreen(gl)

      glow.spread(layers.at("picture"))
      layers.into(null)
      tone.start()
      sample(gl, tone, { picture: layers.at("picture"), ...glow.textures() })
      drawScreen(gl)
    },
  }
}
