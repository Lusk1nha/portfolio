import { VALUES, type Fallen } from "@/domain/lab/blackHole"
import type { Camera } from "@/domain/lab/camera"
import {
  compile,
  createGlow,
  createLayers,
  createTexture,
  drawScreen,
  openGl,
  sample,
  SCREEN_VERTEX,
} from "../gl"
import { LIGHT_FRAGMENT, TONE_FRAGMENT } from "./shaders"

export interface FallenStar extends Fallen {
  /** Simulated seconds since it was thrown. */
  readonly since: number
}

export interface Grid {
  readonly width: number
  readonly height: number
}

export function createView(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const gl = openGl(canvas)
  const shine = compile(gl, SCREEN_VERTEX, LIGHT_FRAGMENT)
  const tone = compile(gl, SCREEN_VERTEX, TONE_FRAGMENT)
  const layers = createLayers(gl, { picture: 1 })
  const glow = createGlow(gl)
  let traced: WebGLTexture | null = null
  let grid: Grid = { width: 0, height: 0 }

  return {
    resize(width: number, height: number) {
      canvas.width = width
      canvas.height = height
      layers.resize(width, height)
      glow.resize(width, height)
    },

    /** Makes room for this many rays. */
    load(next: Grid) {
      grid = next
      gl.deleteTexture(traced)
      gl.activeTexture(gl.TEXTURE0)
      traced = createTexture(gl, gl.NEAREST, gl.CLAMP_TO_EDGE)
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, grid.width, grid.height)
    },

    draw(
      rays: Float32Array,
      { eye, right, up, forward, lens }: Camera,
      time: number,
      fallen: readonly FallenStar[]
    ) {
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, traced)
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        grid.width,
        grid.height,
        gl.RGBA,
        gl.FLOAT,
        rays.subarray(0, grid.width * grid.height * VALUES)
      )

      const stars = new Float32Array(16)
      fallen.slice(-4).forEach(({ r, angle, since }, i) => {
        stars.set([r, angle, since, 1], i * 4)
      })
      // What reaches the inner edge lights it up for a while.
      const flare = fallen.reduce(
        (sum, { since }) => sum + Math.exp(-(((since - 6) / 2.4) ** 2)),
        0
      )

      layers.into("picture")
      shine.start()
      sample(gl, shine, { rays: traced! })
      gl.uniform2f(shine.at("grid"), grid.width, grid.height)
      gl.uniform3f(shine.at("eye"), ...eye)
      gl.uniform2f(shine.at("lens"), ...lens)
      gl.uniformMatrix3fv(shine.at("basis"), false, [
        ...right,
        ...up,
        ...forward,
      ])
      gl.uniform1f(shine.at("time"), time)
      gl.uniform4fv(shine.at("fallen"), stars)
      gl.uniform1f(shine.at("flare"), flare)
      drawScreen(gl)

      glow.spread(layers.at("picture"))
      layers.into(null)
      tone.start()
      sample(gl, tone, { picture: layers.at("picture"), ...glow.textures() })
      gl.uniform1f(tone.at("flare"), flare)
      drawScreen(gl)
    },
  }
}
