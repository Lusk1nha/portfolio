// @vitest-environment node
import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { MAX_STARS, SOURCES } from "@/domain/lab/constants/gravity"
import {
  HOLES,
  launchHole,
  RUNS,
  seedGalaxies,
  separation,
} from "@/domain/lab/galaxy"
import type { GravityEngine } from "@/domain/ports/Engine"
import { createTypescriptEngine } from "./typescriptEngine"
import { compileBytes } from "../compile"
import { createWasmEngine } from "./wasmEngine"

const initial = seedGalaxies(2_048)

const compiled = () => {
  const file = fs.readFileSync("src/infrastructure/lab/galaxies/gravity.wasm")
  return compileBytes(new Uint8Array(file).buffer)
}

function run(engine: GravityEngine, steps: number) {
  for (let i = 0; i < steps; i++) engine.step()
}

/** The furthest apart that any star got, in place and in velocity. */
function furthest(a: Float32Array, b: Float32Array) {
  const count = a.length / RUNS
  const worst = { place: 0, velocity: 0 }
  for (let i = 0; i < a.length; i++) {
    const star = i % count
    // Slots still waiting are parked too far away for single precision.
    if (star > SOURCES - HOLES && star < SOURCES) continue
    const what = i < count * 3 ? "place" : "velocity"
    worst[what] = Math.max(worst[what], Math.abs(a[i] - b[i]))
  }
  return worst
}

describe("gravity engines", () => {
  // The largest is the most the page offers; fewer steps keep it in seconds.
  it.each([
    { stars: 2_048, steps: 60 },
    { stars: MAX_STARS, steps: 20 },
  ])(
    "Rust and TypeScript agree on $stars stars, black hole included",
    async ({ stars, steps }) => {
      const universe = seedGalaxies(stars)
      const wasm = createWasmEngine(await compiled())(universe)
      const typescript = createTypescriptEngine(universe)
      for (const engine of [wasm, typescript]) {
        launchHole(engine, [0, 0, 0], [0.5, 0, 0], 0)
        run(engine, steps)
      }

      // Single against double precision, in a disc a hundred units wide where
      // stars move by about one unit in a step.
      const { place, velocity } = furthest(wasm.state, typescript.state)
      expect(place).toBeLessThan(0.001)
      expect(velocity).toBeLessThan(0.0001)
    },
    30_000
  )

  it("brings the two cores together", () => {
    const engine = createTypescriptEngine(initial)
    const before = separation(engine.state)
    run(engine, 200)

    expect(separation(engine.state)).toBeLessThan(before)
    expect(engine.state.every(Number.isFinite)).toBe(true)
  })
})
