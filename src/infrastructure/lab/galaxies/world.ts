import type { ScreenPoint } from "@/domain/lab/camera"
import {
  calibratedCount,
  centreOf,
  dragCores,
  launchHole,
  seedGalaxies,
} from "@/domain/lab/galaxy"
import { galaxyCamera, onPlane } from "@/domain/lab/galaxyCamera"
import type { GravityEngine } from "@/domain/ports/Engine"
import { timeOf, type WorldModule } from "../world"
import wasmUrl from "./gravity.wasm?url"
import { createSky } from "./sky"
import { createTypescriptEngine } from "./typescriptEngine"
import { createWasmEngine } from "./wasmEngine"

/** Stars in the timed steps that size an automatic run. */
const SAMPLE = 32_768

/** Steps a drag is worth: a longer one throws the hole faster. */
const THROW = 110

const createWorld: WorldModule["createWorld"] = (canvas, compiled) => {
  const sky = createSky(canvas)
  const create = compiled ? createWasmEngine(compiled) : createTypescriptEngine
  let engine: GravityEngine
  let launched = 0
  let aspect = 1

  const camera = (seconds: number) =>
    galaxyCamera(seconds, aspect, centreOf(engine.state))

  return {
    still: 7,
    calibrate: () =>
      calibratedCount(SAMPLE, timeOf(create(seedGalaxies(SAMPLE)).step)),
    reset(count) {
      const universe = seedGalaxies(count)
      engine = create(universe)
      sky.load(universe)
      launched = 0
    },
    step() {
      engine.step()
      dragCores(engine.state)
    },
    draw: (seconds) => sky.draw(engine, camera(seconds)),
    resize({ width, height }) {
      aspect = width / height
      sky.resize(width, height)
    },
    launch(from: ScreenPoint, to: ScreenPoint, seconds) {
      const start = onPlane(camera(seconds), from)
      const end = onPlane(camera(seconds), to)
      const speed = (axis: 0 | 1) => (end[axis] - start[axis]) / THROW
      launchHole(engine, start, [speed(0), speed(1), 0], launched++)
    },
  }
}

export { createWorld, wasmUrl }
