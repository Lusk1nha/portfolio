// wasm/gravity/src/lib.rs must use the same softening.
import { SOFTENING } from "@/domain/lab/galaxy"
import type { SimulationEngine } from "@/domain/ports/SimulationEngine"

export function createTypescriptEngine(
  initial: Float32Array
): SimulationEngine {
  const state = initial.slice()
  const count = state.length / 5
  const x = state.subarray(0, count)
  const y = state.subarray(count, count * 2)
  const vx = state.subarray(count * 2, count * 3)
  const vy = state.subarray(count * 3, count * 4)
  const mass = state.subarray(count * 4)

  function step() {
    for (let i = 0; i < count; i++) {
      const xi = x[i]
      const yi = y[i]
      let ax = 0
      let ay = 0
      for (let j = 0; j < count; j++) {
        const dx = x[j] - xi
        const dy = y[j] - yi
        const squared = dx * dx + dy * dy + SOFTENING
        const pull = mass[j] / (squared * Math.sqrt(squared))
        ax += dx * pull
        ay += dy * pull
      }
      vx[i] += ax
      vy[i] += ay
    }
    // Everyone moves only after everyone has been pulled.
    for (let i = 0; i < count; i++) {
      x[i] += vx[i]
      y[i] += vy[i]
    }
  }

  return { kind: "typescript", state, step }
}
