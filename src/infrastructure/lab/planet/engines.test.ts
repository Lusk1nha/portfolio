// @vitest-environment node
import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { seedPlanet } from "@/domain/lab/planet"
import { compileBytes } from "../compile"
import { createTypescriptEngine } from "./typescriptEngine"
import { createWasmEngine } from "./wasmEngine"

const SMALL = 2 * 128 * 128

const compiled = async () => {
  const file = fs.readFileSync("src/infrastructure/lab/planet/planet.wasm")
  return createWasmEngine(await compileBytes(new Uint8Array(file).buffer))
}

const sum = (values: Float32Array) => values.reduce((a, b) => a + b, 0)

describe("erosion engines", () => {
  it("Rust and TypeScript carve the same planet", async () => {
    const wasm = (await compiled())(seedPlanet(SMALL))
    const typescript = createTypescriptEngine(seedPlanet(SMALL))
    for (let i = 0; i < 60; i++) {
      wasm.step()
      typescript.step()
    }

    let furthest = 0
    for (let i = 0; i < SMALL; i++) {
      furthest = Math.max(
        furthest,
        Math.abs(wasm.terrain[i] - typescript.terrain[i]),
        Math.abs(wasm.water[i] - typescript.water[i])
      )
    }
    expect(furthest).toBeLessThan(0.05)
  })

  it("moves water and ground around without making any", async () => {
    const planet = seedPlanet(SMALL)
    const [water, ground] = [sum(planet.water), sum(planet.terrain)]
    const engine = (await compiled())(planet)
    for (let i = 0; i < 300; i++) engine.step()

    expect(Math.abs(sum(engine.water) / water - 1)).toBeLessThan(0.01)
    // Soil still in the water is on its way: a sliver of the relief.
    expect(Math.abs(sum(engine.terrain) - ground) / SMALL).toBeLessThan(0.05)
    expect(engine.terrain.every(Number.isFinite)).toBe(true)
  })
})
