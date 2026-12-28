import type { SimulationEngine } from "@/domain/ports/SimulationEngine"

interface ParticlesModule {
  readonly memory: WebAssembly.Memory
  state(): number
  step(
    count: number,
    width: number,
    height: number,
    x: number,
    y: number,
    radius: number,
    wind: number
  ): void
}

/** Instantiates the compiled crate; `size` is what was really downloaded. */
export async function loadParticles(bytes: ArrayBuffer) {
  const { instance } = await WebAssembly.instantiate(bytes)
  const module = instance.exports as unknown as ParticlesModule

  return {
    size: bytes.byteLength,
    createEngine(initial: Float32Array): SimulationEngine {
      const count = initial.length / 4
      // The module's memory never grows, so this view stays valid.
      const state = new Float32Array(
        module.memory.buffer,
        module.state(),
        initial.length
      )
      state.set(initial)
      return {
        kind: "wasm",
        state,
        step: ({ width, height }, { x, y, radius }, wind) =>
          module.step(count, width, height, x, y, radius, wind),
      }
    },
  }
}
