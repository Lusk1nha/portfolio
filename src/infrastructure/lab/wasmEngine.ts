import { RUNS, type Universe } from "@/domain/lab/galaxy"
import type { SimulationEngine } from "@/domain/ports/SimulationEngine"

interface GravityModule {
  readonly memory: WebAssembly.Memory
  state(): number
  sources(): number
  step(count: number): void
}

/** Instantiates the compiled crate; `size` is what was really downloaded. */
export async function loadGravity(bytes: ArrayBuffer) {
  const { instance } = await WebAssembly.instantiate(bytes)
  const module = instance.exports as unknown as GravityModule

  /** The module's memory never grows, so these views stay valid. */
  function write(at: number, values: Float32Array) {
    const view = new Float32Array(module.memory.buffer, at, values.length)
    view.set(values)
    return view
  }

  return {
    size: bytes.byteLength,
    /** One engine at a time: they share the module's memory. */
    createEngine(initial: Universe): SimulationEngine {
      const count = initial.state.length / RUNS
      return {
        kind: "wasm",
        state: write(module.state(), initial.state),
        sources: write(module.sources(), initial.sources),
        step: () => module.step(count),
      }
    },
  }
}
