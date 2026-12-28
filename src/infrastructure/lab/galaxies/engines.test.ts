// @vitest-environment node
import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { SOURCES } from "@/domain/lab/constants/gravity"
import {
  HOLES,
  launchHole,
  seedGalaxies,
  separation,
} from "@/domain/lab/galaxy"
import type { GravityEngine } from "@/domain/ports/Engine"
import { createTypescriptEngine } from "./typescriptEngine"
import { compileBytes } from "../compile"
import { createWasmEngine } from "./wasmEngine"

const COUNT = 2_048
const initial = seedGalaxies(COUNT)

const compiled = () => {
  const file = fs.readFileSync("src/infrastructure/lab/galaxies/gravity.wasm")
  return compileBytes(new Uint8Array(file).buffer)
}

function run(engine: GravityEngine, steps: number) {
  for (let i = 0; i < steps; i++) engine.step()
}

describe("gravity engines", () => {
  it("Rust and TypeScript agree, black hole included", async () => {
    const wasm = createWasmEngine(await compiled())(initial)
    const typescript = createTypescriptEngine(initial)
    for (const engine of [wasm, typescript]) {
      launchHole(engine, [0, 0, 0], [0.5, 0, 0], 0)
      run(engine, 60)
    }

    // Slots still waiting are parked too far away for single precision.
    const waiting = (i: number) =>
      i % COUNT > SOURCES - HOLES && i % COUNT < SOURCES
    const apart = wasm.state
      .subarray(0, COUNT * 3)
      .reduce(
        (worst, value, i) =>
          waiting(i)
            ? worst
            : Math.max(worst, Math.abs(value - typescript.state[i])),
        0
      )
    // Single against double precision, in a disc a hundred units wide.
    expect(apart).toBeLessThan(0.1)
  })

  it("brings the two cores together", () => {
    const engine = createTypescriptEngine(initial)
    const before = separation(engine.state)
    run(engine, 200)

    expect(separation(engine.state)).toBeLessThan(before)
    expect(engine.state.every(Number.isFinite)).toBe(true)
  })
})
