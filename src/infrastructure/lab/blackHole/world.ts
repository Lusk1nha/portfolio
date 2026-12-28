import {
  calibratedRays,
  gridFor,
  holeCamera,
  onDisc,
  viewOf,
} from "@/domain/lab/blackHole"
import { timeOf, type WorldModule } from "../world"
import wasmUrl from "./light.wasm?url"
import { createTypescriptEngine } from "./typescriptEngine"
import { createView, type FallenStar } from "./view"
import { createWasmEngine } from "./wasmEngine"

/** Rays in the timed steps that size an automatic run. */
const SAMPLE = 65_536

/** Seconds after which nothing is left of a star. */
const GONE = 30

const createWorld: WorldModule["createWorld"] = (canvas, compiled) => {
  const view = createView(canvas)
  const engine = compiled
    ? createWasmEngine(compiled)
    : createTypescriptEngine()
  let grid = { width: 0, height: 0 }
  let size = SAMPLE
  let aspect = 1
  let steps = 0
  let fallen: FallenStar[] = []
  /** The camera the rays in hand were traced for. */
  let tracedAt = 0

  function trace(seconds: number) {
    engine.trace(viewOf(holeCamera(seconds, aspect)), grid.width, grid.height)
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
      const camera = viewOf(holeCamera(42, aspect))
      const ms = timeOf(() => engine.trace(camera, width, height))
      return calibratedRays(SAMPLE, ms)
    },
    reset(rays) {
      size = rays
      steps = 0
      fallen = []
      fit()
      trace(0)
    },
    step(seconds) {
      trace(seconds)
      steps++
      fallen = fallen
        .map((star) => ({ ...star, since: star.since + 1 / 60 }))
        .filter(({ since }) => since < GONE)
    },
    draw(seconds) {
      // Paused or resized, there may be no rays for this camera yet.
      if (seconds !== tracedAt) trace(seconds)
      view.draw(engine.rays, holeCamera(seconds, aspect), steps / 60, fallen)
    },
    resize({ width, height }) {
      aspect = width / height
      view.resize(width, height)
      fit()
      trace(tracedAt)
    },
    launch(from, _to, seconds) {
      const star = onDisc(holeCamera(seconds, aspect), from)
      fallen = [...fallen, { ...star, since: 0 }].slice(-4)
    },
  }
}

export { createWorld, wasmUrl }
