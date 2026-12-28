import { calibratedCount, launchHole, seedGalaxies } from "@/domain/lab/galaxy"
import type { SimulationEngine } from "@/domain/ports/SimulationEngine"
import { createGlow } from "./glow"
import type {
  SimulationCommand,
  SimulationEvent,
  StartOptions,
} from "./protocol"
import { createTypescriptEngine } from "./typescriptEngine"
import { loadGravity } from "./wasmEngine"

/** How often the readings go out, in milliseconds. */
const REPORT = 500

/** Bodies in the timed steps that size an automatic run. */
const SAMPLE = 2_048

type Canvas = HTMLCanvasElement | OffscreenCanvas

async function engineFactory({ engine, wasmUrl }: StartOptions) {
  if (engine === "typescript") {
    return { size: 0, create: createTypescriptEngine }
  }
  const response = await fetch(wasmUrl)
  if (!response.ok) throw new Error(`${response.status}`)
  const { size, createEngine } = await loadGravity(await response.arrayBuffer())
  return { size, create: createEngine }
}

function calibrate(create: (state: Float32Array) => SimulationEngine) {
  const engine = create(seedGalaxies(SAMPLE))
  engine.step()
  const started = performance.now()
  for (let i = 0; i < 3; i++) engine.step()
  return calibratedCount(SAMPLE, (performance.now() - started) / 3)
}

/**
 * Steps one universe and draws it, once per frame. The worker and the
 * main-thread fallback both run this, so they cannot drift apart.
 */
export async function createRunner(
  canvas: Canvas,
  options: StartOptions,
  report: (event: SimulationEvent) => void
) {
  const width = (canvas.width = options.bounds.width)
  const height = (canvas.height = options.bounds.height)
  const context = canvas.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null
  if (!context) throw new Error("no 2d context")
  const glow = createGlow(context, width, height)
  const { size, create } = await engineFactory(options)

  let engine: SimulationEngine
  let frame = 0
  let steps = 0
  let launched = 0
  let frames = 0
  let busy = 0
  let since = 0

  function reset(count: number) {
    engine = create(seedGalaxies(count))
    steps = launched = frames = busy = 0
    since = performance.now()
    glow.clear()
    glow.draw(engine.state)
  }

  function loop() {
    const started = performance.now()
    engine.step()
    const now = performance.now()
    busy += now - started
    steps++
    frames++
    glow.draw(engine.state)

    if (now - since >= REPORT) {
      const fps = (frames * 1000) / (now - since)
      report({ type: "stats", fps, stepMs: busy / frames, steps })
      frames = busy = 0
      since = now
    }
    frame = requestAnimationFrame(loop)
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
  }

  function resume() {
    if (frame) return
    frames = busy = 0
    since = performance.now()
    frame = requestAnimationFrame(loop)
  }

  const count = options.count ?? calibrate(create)
  reset(count)
  report({ type: "ready", count, wasmSize: size })

  return {
    send(command: SimulationCommand) {
      switch (command.type) {
        case "reset":
          reset(command.count)
          break
        case "launch":
          launchHole(engine.state, command.hole, launched++)
          glow.draw(engine.state)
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
