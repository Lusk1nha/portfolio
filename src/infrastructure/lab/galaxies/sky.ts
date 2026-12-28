import type { Camera } from "@/domain/lab/camera"
import { SOURCES } from "@/domain/lab/constants/gravity"
import { HOLES, RUNS, separation, type Universe } from "@/domain/lab/galaxy"
import type { GravityEngine } from "@/domain/ports/Engine"
import {
  compile,
  createGlow,
  createLayers,
  drawScreen,
  openGl,
  sample,
  SCREEN_VERTEX,
} from "../gl"
import {
  FINAL_FRAGMENT,
  GAS_FRAGMENT,
  GAS_VERTEX,
  STAR_FRAGMENT,
  STAR_VERTEX,
} from "./shaders"

/** Bodies also drawn as clouds of gas. */
const GAS = 14_000

/** How wide a black hole bends light, in world units. */
const EINSTEIN = 20

/** Draws a universe: stars and gas in HDR, two sizes of glow, then the lens. */
export function createSky(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const gl = openGl(canvas)
  const stars = compile(gl, STAR_VERTEX, STAR_FRAGMENT)
  const gas = compile(gl, GAS_VERTEX, GAS_FRAGMENT)
  const final = compile(gl, SCREEN_VERTEX, FINAL_FRAGMENT)

  const positions = gl.createBuffer()
  const origins = gl.createBuffer()
  const bodies = gl.createVertexArray()
  gl.blendFunc(gl.ONE, gl.ONE)

  const layers = createLayers(gl, { stars: 1 })
  const glow = createGlow(gl)

  return {
    resize(width: number, height: number) {
      canvas.width = width
      canvas.height = height
      layers.resize(width, height)
      glow.resize(width, height)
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

    draw({ state, sources }: GravityEngine, camera: Camera) {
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
      layers.into("stars")
      gl.clear(gl.COLOR_BUFFER_BIT)
      // The same total light whatever the count and the size of the screen.
      const height = canvas.height / 1000
      body(stars, (0.72 * 262_144 * height * height) / count)
      gl.uniform2f(stars.at("screen"), canvas.width, canvas.height)
      gl.drawArrays(gl.POINTS, SOURCES, count - SOURCES)
      gl.disable(gl.BLEND)

      glow.spread(layers.at("stars"), () => {
        const clouds = Math.min(GAS, count - SOURCES)
        gl.bindVertexArray(bodies)
        gl.enable(gl.BLEND)
        body(gas, (0.018 * GAS) / clouds)
        gl.uniform2f(
          gas.at("screen"),
          Math.ceil(canvas.width / 4),
          Math.ceil(canvas.height / 4)
        )
        gl.drawArrays(gl.POINTS, SOURCES, clouds)
        gl.disable(gl.BLEND)
      })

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

      layers.into(null)
      final.start()
      sample(gl, final, { stars: layers.at("stars"), ...glow.textures() })
      gl.uniformMatrix3fv(final.at("basis"), false, basis)
      gl.uniform2f(final.at("lens"), ...lens)
      gl.uniform4fv(final.at("holes"), holes)
      gl.uniform1f(final.at("exposure"), 1 + burst * 0.5)
      drawScreen(gl)
    },
  }
}
