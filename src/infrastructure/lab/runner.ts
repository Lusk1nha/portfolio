import { NO_POINTER, seedState, windAt } from "@/domain/lab/particles"
import type {
  EngineKind,
  SimulationEngine,
} from "@/domain/ports/SimulationEngine"
import type {
  SimulationCommand,
  SimulationEvent,
  StartOptions,
} from "./protocol"
import { createTypescriptEngine } from "./typescriptEngine"
import { loadParticles } from "./wasmEngine"

/** Frames averaged into one report, about twice a second. */
const SAMPLE = 30

type Canvas = HTMLCanvasElement | OffscreenCanvas

/** 0xAABBGGRR, the byte order of ImageData on little-endian machines. */
const pixel = (color: string) =>
  (0xff000000 |
    (parseInt(color.slice(5, 7), 16) << 16) |
    (parseInt(color.slice(3, 5), 16) << 8) |
    parseInt(color.slice(1, 3), 16)) >>>
  0

/**
 * Steps a simulation and draws it, once per frame. The worker and the
 * main-thread fallback both run this, so they cannot drift apart.
 */
export async function createRunner(
  canvas: Canvas,
  options: StartOptions,
  report: (event: SimulationEvent) => void
) {
  const { bounds, count } = options
  const width = (canvas.width = bounds.width)
  const height = (canvas.height = bounds.height)
  const context = canvas.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null
  if (!context) throw new Error("no 2d context")
  const image = context.createImageData(width, height)
  const pixels = new Uint32Array(image.data.buffer)

  const wasm = await fetch(options.wasmUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`${response.status}`)
      return response.arrayBuffer()
    })
    .then(loadParticles)
    .catch(() => null)

  const create = (kind: EngineKind, from: Float32Array): SimulationEngine =>
    kind === "wasm" && wasm
      ? wasm.createEngine(from)
      : createTypescriptEngine(from)

  let engine = create(options.engine, seedState(count, bounds))
  let color = pixel(options.color)
  let pointer = NO_POINTER
  let frame = 0
  let elapsed = 0
  let frames = 0
  let time = 0

  function draw() {
    const { state } = engine
    pixels.fill(0)
    for (let i = 0; i < count; i++) {
      // Two pixels square, kept off the far edges.
      const x = Math.min(state[i] | 0, width - 2)
      const y = Math.min(state[count + i] | 0, height - 2)
      const at = y * width + x
      pixels[at] = pixels[at + 1] = color
      pixels[at + width] = pixels[at + width + 1] = color
    }
    context!.putImageData(image, 0, 0)
  }

  function loop() {
    const started = performance.now()
    engine.step(bounds, pointer, windAt(time++))
    elapsed += performance.now() - started
    draw()

    if (++frames === SAMPLE) {
      report({ type: "stats", engine: engine.kind, stepMs: elapsed / frames })
      elapsed = frames = 0
    }
    frame = requestAnimationFrame(loop)
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
  }

  function resume() {
    if (!frame) frame = requestAnimationFrame(loop)
  }

  report({ type: "ready", wasmSize: wasm?.size ?? null })
  resume()

  return {
    send(command: SimulationCommand) {
      switch (command.type) {
        case "engine":
          // The new engine carries on from where the old one stopped.
          engine = create(command.engine, engine.state.slice())
          elapsed = frames = 0
          break
        case "pointer":
          pointer = command.pointer
          break
        case "color":
          color = pixel(command.color)
          draw()
          break
        case "pause":
          pause()
          break
        case "resume":
          resume()
      }
    },
    dispose: pause,
  }
}
