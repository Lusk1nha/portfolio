import type {
  SimulationCommand,
  SimulationEvent,
  StartOptions,
} from "./protocol"
import type { World } from "./world"

/** One step of simulated time; fast screens do not hurry the simulation. */
const FRAME = 1000 / 60

/** How often the readings go out, in milliseconds. */
const REPORT = 500

/**
 * Steps one world and draws it, once per frame. The worker and the main-thread
 * fallback both run this, so they cannot drift apart.
 */
export function createRunner(
  world: World,
  options: StartOptions,
  wasmSize: number,
  report: (event: SimulationEvent) => void
) {
  world.resize(options.bounds)

  let frame = 0
  let steps = 0
  let frames = 0
  let busy = 0
  let since = 0
  let next = 0
  /** Real time spent running: the camera follows it, not the simulation. */
  let elapsed = 0
  let last = 0

  const seconds = () => (options.travel ? elapsed / 1000 : world.still)
  const draw = () => world.draw(seconds())

  function reset(size: number) {
    world.reset(size)
    steps = frames = busy = elapsed = 0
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

    world.step(seconds())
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

  const size = options.size ?? world.calibrate()
  reset(size)
  report({ type: "ready", size, wasmSize })

  return {
    send(command: SimulationCommand) {
      switch (command.type) {
        case "reset":
          reset(command.size)
          break
        case "launch":
          world.launch(command.from, command.to, seconds())
          draw()
          break
        case "resize":
          world.resize(command.bounds)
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
