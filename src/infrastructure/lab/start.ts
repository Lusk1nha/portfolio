import { fetchCompiled } from "./compile"
import type { SimulationEvent, StartOptions } from "./protocol"
import { createRunner } from "./runner"
import { WORLDS } from "./worlds"

/** Downloads one experiment and gets it to its first picture. */
export async function start(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  options: StartOptions,
  report: (event: SimulationEvent) => void
) {
  const { createWorld, wasmUrl } = await WORLDS[options.experiment]()
  const compiled =
    options.engine === "wasm" ? await fetchCompiled(wasmUrl) : null
  const world = createWorld(canvas, compiled)
  // Reading a pixel back is the one way to wait for a graphics card, or for the
  // processor that stands in for one: that first picture can take seconds.
  const finish = () => {
    const gl = canvas.getContext("webgl2") as WebGL2RenderingContext | null
    gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
  }
  return createRunner(world, options, compiled?.size ?? 0, report, finish)
}
