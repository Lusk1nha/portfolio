export type EngineKind = "wasm" | "typescript"

/** A gravity simulation, whatever language it is written in. */
export interface SimulationEngine {
  readonly kind: EngineKind
  /** Six runs of `count` values: x, y, z and the three velocities. */
  readonly state: Float32Array
  /** Mass, then softening squared, of the bodies that pull. */
  readonly sources: Float32Array
  /** Every source pulls every body, then they all move one step. */
  step(): void
}
