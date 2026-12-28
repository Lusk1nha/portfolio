import type { Bounds, Pointer } from "@/domain/lab/particles"

export type EngineKind = "wasm" | "typescript"

/** A particle simulation, whatever language it is written in. */
export interface SimulationEngine {
  readonly kind: EngineKind
  /** Four runs of `count` values: x, y, previous x, previous y. */
  readonly state: Float32Array
  /** Advances one fixed time step. */
  step(bounds: Bounds, pointer: Pointer, wind: number): void
}
