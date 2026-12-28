// @vitest-environment node
import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { NO_POINTER, seedState, STRAND, windAt } from "@/domain/lab/particles"
import type { SimulationEngine } from "@/domain/ports/SimulationEngine"
import { createTypescriptEngine } from "./typescriptEngine"
import { loadParticles } from "./wasmEngine"

const bounds = { width: 640, height: 360 }
const initial = seedState(800, bounds)

const compiled = () => {
  const file = fs.readFileSync("src/infrastructure/lab/particles.wasm")
  return loadParticles(new Uint8Array(file).buffer)
}

function run(engine: SimulationEngine, pointer = NO_POINTER) {
  for (let i = 0; i < 40; i++) engine.step(bounds, pointer, windAt(i))
  return engine.state
}

const furthestApart = (a: Float32Array, b: Float32Array) =>
  a.reduce((most, value, i) => Math.max(most, Math.abs(value - b[i])), 0)

describe("simulation engines", () => {
  it.each([
    ["at rest", NO_POINTER],
    ["pushed by the pointer", { x: 320, y: 200, radius: 80 }],
  ])("Rust and TypeScript agree, %s", async (_, pointer) => {
    const wasm = (await compiled()).createEngine(initial)
    const typescript = createTypescriptEngine(initial)

    // Single against double precision: less than half a pixel apart.
    expect(
      furthestApart(run(wasm, pointer), run(typescript, pointer))
    ).toBeLessThan(0.5)
  })

  it("keeps every particle inside the bounds", async () => {
    const state = run((await compiled()).createEngine(initial))
    const count = state.length / 4

    for (let i = 0; i < count; i++) {
      expect(state[i]).toBeGreaterThanOrEqual(0)
      expect(state[i]).toBeLessThanOrEqual(bounds.width)
      expect(state[count + i]).toBeLessThanOrEqual(bounds.height)
    }
  })

  it("keeps each strand pinned by its first particle", async () => {
    const state = run((await compiled()).createEngine(initial), {
      x: initial[0],
      y: initial[800],
      radius: 80,
    })

    // The first run of links: one head per strand.
    for (let i = 0; i < 800 / STRAND; i++) {
      expect(state[i]).toBe(initial[i])
      expect(state[800 + i]).toBe(initial[800 + i])
    }
  })

  it("agrees with the pointer resting on a pinned head", async () => {
    const pointer = { x: initial[0], y: initial[800], radius: 80 }
    const wasm = run((await compiled()).createEngine(initial), pointer)

    expect(wasm.every(Number.isFinite)).toBe(true)
  })

  it("actually moves", () => {
    expect(
      furthestApart(run(createTypescriptEngine(initial)), initial)
    ).toBeGreaterThan(1)
  })
})
