import { VALUES } from "@/domain/lab/constants/light"
import type { Camera } from "@/domain/lab/camera"
import { PIECE, type Star } from "@/domain/lab/tidal"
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
} from "../gl"
import {
  DEBRIS_FRAGMENT,
  DEBRIS_VERTEX,
  LIGHT_FRAGMENT,
  TONE_FRAGMENT,
} from "./shaders"

/** Size of the map of the debris: steps around, and steps outwards. */
const AROUND = 1024
const OUTWARDS = 384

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
  const grain = createGrain(gl)

  const scatter = compile(gl, DEBRIS_VERTEX, DEBRIS_FRAGMENT)
  const map = createLayers(gl, { debris: 1 })
  map.resize(AROUND, OUTWARDS)
  gl.bindTexture(gl.TEXTURE_2D, map.at("debris"))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  const places = gl.createVertexArray()
  const pieces = gl.createBuffer()
  gl.bindVertexArray(places)
  gl.bindBuffer(gl.ARRAY_BUFFER, pieces)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, PIECE * 4, 0)

  function drawDebris(stars: readonly Star[]) {
    map.into("debris")
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    scatter.start()
    gl.bindVertexArray(places)
    gl.bindBuffer(gl.ARRAY_BUFFER, pieces)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    for (const { pieces } of stars) {
      gl.bufferData(gl.ARRAY_BUFFER, pieces, gl.STREAM_DRAW)
      gl.drawArrays(gl.POINTS, 0, pieces.length / PIECE)
    }
    gl.disable(gl.BLEND)
  }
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
      stars: readonly Star[],
      /**
       * How much the hole is being fed, how much light is left, and seconds
       * since the visitor let go.
       */
      {
        flare,
        bright,
        falling,
      }: { flare: number; bright: number; falling: number }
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

      drawDebris(stars)

      layers.into("picture")
      shine.start()
      sample(gl, shine, { rays: traced!, debris: map.at("debris") })
      grain(shine)
      gl.uniform2f(shine.at("grid"), grid.width, grid.height)
      gl.uniform3f(shine.at("eye"), ...eye)
      gl.uniform2f(shine.at("lens"), ...lens)
      gl.uniformMatrix3fv(shine.at("basis"), false, [
        ...right,
        ...up,
        ...forward,
      ])
      gl.uniform1f(shine.at("time"), time)
      gl.uniform1f(shine.at("bright"), bright)
      gl.uniform1f(shine.at("falling"), falling)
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
