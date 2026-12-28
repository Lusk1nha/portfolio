import {
  calibratedRays,
  DIVE,
  gridFor,
  holeCamera,
  lightAt,
  onDisc,
  viewOf,
} from "@/domain/lab/blackHole"
import { NO_ORBIT } from "@/domain/lab/camera"
import { stepStar, throwStar, type Star } from "@/domain/lab/tidal"
import { timeOf, type WorldModule } from "../world"
import wasmUrl from "./light.wasm?url"
import { createTypescriptEngine } from "./typescriptEngine"
import { createView } from "./view"
import { createWasmEngine } from "./wasmEngine"

/** Rays in the timed steps that size an automatic run. */
const SAMPLE = 65_536

/** Stars falling at once. */
const STARS = 4

const createWorld: WorldModule["createWorld"] = (canvas, compiled) => {
  const view = createView(canvas)
  const engine = compiled
    ? createWasmEngine(compiled)
    : createTypescriptEngine()
  let grid = { width: 0, height: 0 }
  let size = SAMPLE
  let aspect = 1
  let steps = 0
  let stars: Star[] = []
  let flare = 0
  let orbit = NO_ORBIT
  /** When the visitor let go, in seconds. */
  let dived: number | null = null
  /** The camera the rays in hand were traced for. */
  let tracedAt = 0

  const diving = (seconds: number) => (dived === null ? null : seconds - dived)
  const camera = (seconds: number) =>
    holeCamera(seconds, aspect, orbit, diving(seconds))

  function trace(seconds: number) {
    engine.trace(viewOf(camera(seconds)), grid.width, grid.height)
    tracedAt = seconds
  }

  function fit() {
    grid = gridFor(size, aspect)
    view.load(grid)
  }

  return {
    still: 9,
    calibrate() {
      const { width, height } = gridFor(SAMPLE, aspect)
      // The closest shot, where most rays go around the hole.
      const view = viewOf(holeCamera(42, aspect))
      const ms = timeOf(() => engine.trace(view, width, height))
      return calibratedRays(SAMPLE, ms)
    },
    size: () => grid.width * grid.height,
    reset(rays) {
      size = rays
      steps = 0
      stars = []
      flare = 0
      dived = null
      fit()
      trace(0)
    },
    step(seconds) {
      trace(seconds)
      steps++
      stars = stars.map(stepStar).filter(({ left }) => left > 0)
      const fed = stars.reduce((sum, { swallowed }) => sum + swallowed, 0)
      // It answers at once and calms down slowly.
      flare = Math.min(flare * 0.985 + fed * 0.0016, 1.6)
    },
    draw(seconds) {
      // Paused, turned or resized, there may be no rays for this camera yet.
      if (seconds !== tracedAt) trace(seconds)
      view.draw(engine.rays, camera(seconds), steps / 60, stars, {
        flare,
        bright: lightAt(diving(seconds)),
        falling: diving(seconds) ?? 0,
      })
    },
    resize({ width, height }) {
      aspect = width / height
      view.resize(width, height)
      fit()
      trace(tracedAt)
    },
    launch({ from, power }, seconds) {
      const { r, angle } = onDisc(camera(seconds), from)
      const star = throwStar(r, angle, 0.5 + power * 1.1)
      stars = [...stars, star].slice(-STARS)
    },
    turn({ x, y }) {
      orbit = { turn: orbit.turn - x * 1.6, lift: orbit.lift - y * 1.1 }
      tracedAt = NaN
    },
    dive(seconds) {
      const since = diving(seconds)
      if (since === null || since > DIVE) dived = seconds
    },
  }
}

export { createWorld, wasmUrl }
