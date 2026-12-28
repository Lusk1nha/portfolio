import {
  calibratedCells,
  mapFor,
  seedPlanet,
  strike,
  type Planet,
} from "@/domain/lab/planet"
import { onPlanet, planetCamera, spinAt } from "@/domain/lab/planetCamera"
import type { ErosionEngine } from "@/domain/ports/Engine"
import { timeOf, type WorldModule } from "../world"
import { createGlobe, FALL, type Strike } from "./globe"
import wasmUrl from "./planet.wasm?url"
import { createTypescriptEngine } from "./typescriptEngine"
import { createWasmEngine } from "./wasmEngine"

/** Cells in the timed steps that size an automatic run. */
const SAMPLE = 2 * 256 * 256

/** Rounds of rain in one frame: rock takes its time. */
const ROUNDS = 2

const createWorld: WorldModule["createWorld"] = (canvas, compiled) => {
  const globe = createGlobe(canvas)
  const create = compiled ? createWasmEngine(compiled) : createTypescriptEngine
  let planet: Planet
  let engine: ErosionEngine
  let strikes: Strike[] = []
  let steps = 0
  let aspect = 1

  return {
    still: 9,
    calibrate() {
      const { step } = create(seedPlanet(SAMPLE))
      return calibratedCells(SAMPLE, timeOf(step) * ROUNDS)
    },
    reset(cells) {
      planet = seedPlanet(cells)
      engine = create(planet)
      globe.load(planet)
      strikes = []
      steps = 0
    },
    step() {
      for (let i = 0; i < ROUNDS; i++) engine.step()
      steps++
      strikes = strikes.map((one) => {
        const since = one.since + 1 / 60
        if (one.since < 0 && since >= 0) {
          const { terrain, water } = engine
          strike({ ...mapFor(terrain.length), terrain, water }, one)
        }
        return { ...one, since }
      })
    },
    draw(seconds) {
      globe.draw(
        engine,
        planetCamera(seconds, aspect),
        spinAt(seconds),
        seconds,
        steps / 60,
        strikes
      )
    },
    resize({ width, height }) {
      aspect = width / height
      globe.resize(width, height)
    },
    launch(from, to, seconds) {
      const camera = planetCamera(seconds, aspect)
      const at = onPlanet(camera, from, spinAt(seconds))
      if (!at) return
      const pulled = Math.hypot(to.x - from.x, to.y - from.y)
      const radius = Math.min(0.05 + pulled * 0.1, 0.16)
      strikes = [...strikes, { at, radius, since: -FALL }].slice(-8)
    },
  }
}

export { createWorld, wasmUrl }
