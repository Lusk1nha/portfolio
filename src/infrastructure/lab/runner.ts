import { cameraAt, onPlane } from "@/domain/lab/camera"
import {
  calibratedCount,
  centreOf,
  dragCores,
  launchHole,
  seedGalaxies,
  type Universe,
} from "@/domain/lab/galaxy"
import type { SimulationEngine } from "@/domain/ports/SimulationEngine"
import type {
  SimulationCommand,
  SimulationEvent,
  StartOptions,
} from "./protocol"
import type { Sky } from "./sky"
import { createTypescriptEngine } from "./typescriptEngine"
import { loadGravity } from "./wasmEngine"

/** One step of simulated time; fast screens do not hurry the universe. */
const FRAME = 1000 / 60

/** How often the readings go out, in milliseconds. */
const REPORT = 500

/** Stars in the timed steps that size an automatic run. */
const SAMPLE = 32_768

/** Steps a drag is worth: a longer one throws the hole faster. */
const THROW = 110

/** When a camera that does not travel sees both galaxies, in seconds. */
const WIDE_SHOT = 7

async function engineFactory({ engine, wasmUrl }: StartOptions) {
  if (engine === "typescript") {
    return { size: 0, create: createTypescriptEngine }
  }
  const response = await fetch(wasmUrl)
  if (!response.ok) throw new Error(`${response.status}`)
  const { size, createEngine } = await loadGravity(await response.arrayBuffer())
  return { size, create: createEngine }
}

function calibrate(create: (initial: Universe) => SimulationEngine) {
  const engine = create(seedGalaxies(SAMPLE))
  const time = (steps: number) => {
    const started = performance.now()
    for (let i = 0; i < steps; i++) engine.step()
    return (performance.now() - started) / steps
  }
  // The first steps run before the code is fully optimised.
  time(10)
  return calibratedCount(SAMPLE, time(10))
}

/**
 * Steps one universe and draws it, once per frame. The worker and the
 * main-thread fallback both run this, so they cannot drift apart.
 */
export async function createRunner(
  sky: Sky,
  options: StartOptions,
  report: (event: SimulationEvent) => void
) {
  let { bounds } = options
  sky.resize(bounds.width, bounds.height)
  const { size, create } = await engineFactory(options)

  let engine: SimulationEngine
  let frame = 0
  let steps = 0
  let launched = 0
  let frames = 0
  let busy = 0
  let since = 0
  let next = 0
  /** Real time spent running: the camera follows it, not the simulation. */
  let elapsed = 0
  let last = 0

  const camera = () =>
    cameraAt(
      options.travel ? elapsed / 1000 : WIDE_SHOT,
      bounds.width / bounds.height,
      centreOf(engine.state)
    )
  const draw = () => sky.draw(engine, camera())

  function reset(count: number) {
    const universe = seedGalaxies(count)
    engine = create(universe)
    sky.load(universe)
    steps = launched = frames = busy = elapsed = 0
    since = last = next = performance.now()
    draw()
  }

  function loop() {
    frame = requestAnimationFrame(loop)
    const started = performance.now()
    if (started < next - 2) return
    next = Math.max(next + FRAME, started)
    elapsed += started - last
    last = started

    engine.step()
    dragCores(engine.state)
    const now = performance.now()
    busy += now - started
    steps++
    frames++
    draw()

    if (now - since >= REPORT) {
      const fps = (frames * 1000) / (now - since)
      report({ type: "stats", fps, stepMs: busy / frames, steps })
      frames = busy = 0
      since = now
    }
  }

  function pause() {
    cancelAnimationFrame(frame)
    frame = 0
  }

  function resume() {
    if (frame) return
    frames = busy = 0
    since = last = next = performance.now()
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
        case "launch": {
          const from = onPlane(camera(), command.from)
          const to = onPlane(camera(), command.to)
          const speed = (axis: 0 | 1) => (to[axis] - from[axis]) / THROW
          launchHole(engine, from, [speed(0), speed(1), 0], launched++)
          draw()
          break
        }
        case "resize":
          bounds = command.bounds
          sky.resize(bounds.width, bounds.height)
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
