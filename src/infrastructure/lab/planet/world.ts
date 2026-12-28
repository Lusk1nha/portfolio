import { NO_ORBIT } from "@/domain/lab/camera"
import { METEOR_FALL } from "@/domain/lab/experiments"
import {
  calibratedCells,
  mapFor,
  seedPlanet,
  sinceImpact,
  strike,
  type Planet,
} from "@/domain/lab/planet"
import { onPlanet, planetCamera, spinAt } from "@/domain/lab/planetCamera"
import type { ErosionEngine } from "@/domain/ports/Engine"
import { timeOf, type WorldModule } from "../world"
import { createGlobe, type Strike } from "./globe"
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
  let orbit = NO_ORBIT

  const camera = (seconds: number) => planetCamera(seconds, aspect, orbit)

  return {
    still: 9,
    calibrate() {
      const { step } = create(seedPlanet(SAMPLE))
      return calibratedCells(SAMPLE, timeOf(step) * ROUNDS)
    },
    size: () => engine.terrain.length,
    reset(cells) {
      planet = seedPlanet(cells)
      engine = create(planet)
      globe.load(planet)
      strikes = []
      steps = 0
    },
    step(_, passed) {
      for (let i = 0; i < ROUNDS; i++) engine.step()
      steps++
      strikes = strikes.map((one) => {
        const since = sinceImpact(one.since, passed)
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
        camera(seconds),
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
    launch({ from, power }, seconds) {
      const at = onPlanet(camera(seconds), from, spinAt(seconds))
      const radius = 0.04 + power * 0.085
      strikes = [...strikes, { at, radius, since: -METEOR_FALL }].slice(-8)
    },
    turn({ x, y }) {
      orbit = { turn: orbit.turn - x * 1.1, lift: orbit.lift - y * 0.8 }
    },
  }
}

export { createWorld, wasmUrl }
