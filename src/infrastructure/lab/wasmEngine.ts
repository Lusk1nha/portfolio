import type { SimulationEngine } from "@/domain/ports/SimulationEngine"

interface GravityModule {
  readonly memory: WebAssembly.Memory
  state(): number
  step(count: number): void
}

/** Instantiates the compiled crate; `size` is what was really downloaded. */
export async function loadGravity(bytes: ArrayBuffer) {
  const { instance } = await WebAssembly.instantiate(bytes)
  const module = instance.exports as unknown as GravityModule

  return {
    size: bytes.byteLength,
    /** One engine at a time: they share the module's memory. */
    createEngine(initial: Float32Array): SimulationEngine {
      const count = initial.length / 5
      // The module's memory never grows, so this view stays valid.
      const state = new Float32Array(
        module.memory.buffer,
        module.state(),
        initial.length
      )
      state.set(initial)
      return { kind: "wasm", state, step: () => module.step(count) }
    },
  }
}
