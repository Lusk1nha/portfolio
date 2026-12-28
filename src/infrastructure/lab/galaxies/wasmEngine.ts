import { RUNS, type Universe } from "@/domain/lab/galaxy"
import type { GravityEngine } from "@/domain/ports/Engine"
import type { Compiled } from "../world"

interface GravityModule {
  readonly memory: WebAssembly.Memory
  state(): number
  sources(): number
  step(count: number): void
}

/** One engine at a time: they share the module's memory. */
export function createWasmEngine({ exports }: Compiled) {
  const module = exports as unknown as GravityModule

  /** The module's memory never grows, so these views stay valid. */
  function write(at: number, values: Float32Array) {
    const view = new Float32Array(module.memory.buffer, at, values.length)
    view.set(values)
    return view
  }

  return (initial: Universe): GravityEngine => {
    const count = initial.state.length / RUNS
    return {
      kind: "wasm",
      state: write(module.state(), initial.state),
      sources: write(module.sources(), initial.sources),
      step: () => module.step(count),
    }
  }
}
