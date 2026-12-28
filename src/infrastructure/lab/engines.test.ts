// @vitest-environment node
import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { launchHole, seedGalaxies } from "@/domain/lab/galaxy"
import type { SimulationEngine } from "@/domain/ports/SimulationEngine"
import { createTypescriptEngine } from "./typescriptEngine"
import { loadGravity } from "./wasmEngine"

const COUNT = 512
const initial = seedGalaxies(COUNT)

const compiled = () => {
  const file = fs.readFileSync("src/infrastructure/lab/gravity.wasm")
  return loadGravity(new Uint8Array(file).buffer)
}

function run(engine: SimulationEngine, steps = 30) {
  for (let i = 0; i < steps; i++) engine.step()
  // Positions of everything that is not waiting far away.
  return Array.from(engine.state.subarray(0, COUNT - 4))
}

const furthestApart = (a: number[], b: number[]) =>
  Math.max(...a.map((value, i) => Math.abs(value - b[i])))

describe("gravity engines", () => {
  it("Rust and TypeScript agree, black hole included", async () => {
    const wasm = (await compiled()).createEngine(initial)
    const typescript = createTypescriptEngine(initial)
    for (const engine of [wasm, typescript]) {
      launchHole(engine.state, { x: 500, y: 320, vx: 1, vy: 0 }, 0)
    }

    // Single against double precision: less than half a unit apart.
    expect(furthestApart(run(wasm), run(typescript))).toBeLessThan(0.5)
  })

  it("moves the two cores towards each other", () => {
    const engine = createTypescriptEngine(initial)
    const gap = () => Math.abs(engine.state[0] - engine.state[1])
    const before = gap()
    run(engine, 120)

    expect(gap()).toBeLessThan(before)
    expect(engine.state.every(Number.isFinite)).toBe(true)
  })
})
