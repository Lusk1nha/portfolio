export type EngineKind = "wasm" | "typescript"

/** A gravity simulation, whatever language it is written in. */
export interface SimulationEngine {
  readonly kind: EngineKind
  /** Five runs of `count` values: x, y, velocity x, velocity y, mass. */
  readonly state: Float32Array
  /** Every body pulls on every other, then they all move one step. */
  step(): void
}
