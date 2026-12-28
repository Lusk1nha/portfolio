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

/** Below this many frames per second a coarser picture is worth it. */
const SLOW = 30
/** At least this much coarser each time, or the difference would not show. */
const COARSER = 0.7
const COARSEST = 0.35

/**
 * Steps one world and draws it, once per frame. The worker and the main-thread
 * fallback both run this, so they cannot drift apart.
 */
export function createRunner(
  world: World,
  options: StartOptions,
  wasmSize: number,
  report: (event: SimulationEvent) => void,
  /** Waits until what was drawn is really there. */
  finish: () => void = () => {}
) {
  let { bounds } = options
  /** Share of the full resolution that this machine can draw in time. */
  let sharpness = 1

  function fit() {
    world.resize({
      width: Math.max(Math.round(bounds.width * sharpness), 1),
      height: Math.max(Math.round(bounds.height * sharpness), 1),
    })
  }
  fit()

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
  /** Turns asked for since the last picture, and those the last one shows. */
  let asked = { x: 0, y: 0 }
  let shown = { x: 0, y: 0 }

  function draw() {
    world.draw(seconds())
    shown = { x: shown.x + asked.x, y: shown.y + asked.y }
    asked = { x: 0, y: 0 }
  }

  let pictured = false

  /** Said one frame later, when the picture has reached the screen. */
  function answerTurns() {
    if (!shown.x && !shown.y) return
    report({ type: "turned", ...shown })
    shown = { x: 0, y: 0 }
  }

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
    if (steps && !pictured) {
      pictured = true
      finish()
      report({ type: "pictured" })
    }
    answerTurns()
    const passed = started - last
    elapsed += passed
    last = started

    world.step(seconds(), passed / 1000)
    const now = performance.now()
    busy += now - started
    steps++
    frames++
    draw()

    if (now - since >= REPORT) {
      const fps = (frames * 1000) / (now - since)
      const stepMs = busy / frames
      report({ type: "stats", fps, size: world.size(), stepMs, steps })
      // Slow because of the picture, not of the sums that are being compared.
      const drawing = stepMs < 500 / fps
      if (fps < SLOW && drawing && sharpness > COARSEST) {
        // Half the frames wanted is twice the pixels that fit.
        const less = Math.min(Math.sqrt(fps / SLOW), COARSER)
        sharpness = Math.max(sharpness * less, COARSEST)
        fit()
      }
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

  // Always, even when the size is given: both engines start equally warm.
  const fitting = world.calibrate()
  const size = options.size ?? fitting
  reset(size)
  report({ type: "ready", size, wasmSize })

  return {
    send(command: SimulationCommand) {
      switch (command.type) {
        case "reset":
          reset(command.size)
          break
        case "launch":
          world.launch(command, seconds())
          draw()
          break
        case "turn":
          world.turn?.(command)
          asked = { x: asked.x + command.x, y: asked.y + command.y }
          // While running, the next frame shows it soon enough.
          if (frame) break
          draw()
          answerTurns()
          break
        case "dive":
          world.dive?.(seconds())
          break
        case "resize":
          bounds = command.bounds
          fit()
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
