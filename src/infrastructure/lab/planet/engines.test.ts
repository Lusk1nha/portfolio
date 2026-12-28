// @vitest-environment node
import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { MAX_CELLS } from "@/domain/lab/constants/planet"
import { seedPlanet, type Planet } from "@/domain/lab/planet"
import type { ErosionEngine } from "@/domain/ports/Engine"
import { compileBytes } from "../compile"
import { createTypescriptEngine } from "./typescriptEngine"
import { createWasmEngine } from "./wasmEngine"

const SMALL = 2 * 128 * 128

const inRust = async (planet: Planet) => {
  const file = fs.readFileSync("src/infrastructure/lab/planet/planet.wasm")
  const compiled = await compileBytes(new Uint8Array(file).buffer)
  return createWasmEngine(compiled)(planet)
}
const ENGINES: [string, (planet: Planet) => Promise<ErosionEngine>][] = [
  ["Rust", inRust],
  ["TypeScript", async (planet) => createTypescriptEngine(planet)],
]

const sum = (values: Float32Array) => values.reduce((a, b) => a + b, 0)

describe("erosion engines", () => {
  it.each([
    { cells: SMALL, steps: 60 },
    { cells: MAX_CELLS, steps: 20 },
  ])(
    "Rust and TypeScript carve the same planet of $cells cells",
    async ({ cells, steps }) => {
      const planet = seedPlanet(cells)
      const wasm = await inRust(planet)
      const typescript = createTypescriptEngine(planet)
      for (let i = 0; i < steps; i++) {
        wasm.step()
        typescript.step()
      }

      let furthest = 0
      for (let i = 0; i < cells; i++) {
        furthest = Math.max(
          furthest,
          Math.abs(wasm.terrain[i] - typescript.terrain[i]),
          Math.abs(wasm.water[i] - typescript.water[i])
        )
      }
      expect(furthest).toBeLessThan(0.005)
    },
    30_000
  )

  it.each(ENGINES)(
    "%s moves water and ground around without making any",
    async (_, create) => {
      const planet = seedPlanet(SMALL)
      const [water, ground] = [sum(planet.water), sum(planet.terrain)]
      const engine = await create(planet)
      for (let i = 0; i < 300; i++) engine.step()

      expect(Math.abs(sum(engine.water) / water - 1)).toBeLessThan(0.0001)
      // Soil still in the water is on its way: a sliver of the relief.
      expect(Math.abs(sum(engine.terrain) - ground) / SMALL).toBeLessThan(0.05)
      expect(engine.terrain.every(Number.isFinite)).toBe(true)
    },
    15_000
  )
})
