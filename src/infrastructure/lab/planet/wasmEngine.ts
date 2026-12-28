import type { Planet } from "@/domain/lab/planet"
import type { ErosionEngine } from "@/domain/ports/Engine"
import type { Compiled } from "../world"

interface PlanetModule {
  readonly memory: WebAssembly.Memory
  terrain(): number
  water(): number
  rain(): number
  settle(cells: number): void
  step(width: number, height: number): void
}

/** One planet at a time: they share the module's memory. */
export function createWasmEngine({ exports }: Compiled) {
  const module = exports as unknown as PlanetModule

  /** The module's memory never grows, so these views stay valid. */
  function write(at: number, values: Float32Array) {
    const view = new Float32Array(module.memory.buffer, at, values.length)
    view.set(values)
    return view
  }

  return ({ width, height, terrain, water, rain }: Planet): ErosionEngine => {
    const engine: ErosionEngine = {
      kind: "wasm",
      terrain: write(module.terrain(), terrain),
      water: write(module.water(), water),
      rain: write(module.rain(), rain),
      step: () => module.step(width, height),
    }
    module.settle(terrain.length)
    return engine
  }
}
