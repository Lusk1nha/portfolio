export type EngineKind = "wasm" | "typescript"

/** Gravity on very many stars, whatever language it is written in. */
export interface GravityEngine {
  readonly kind: EngineKind
  /** Six runs of `count` values: x, y, z and the three velocities. */
  readonly state: Float32Array
  /** Mass, then softening squared, of the bodies that pull. */
  readonly sources: Float32Array
  /** Every source pulls every body, then they all move one step. */
  step(): void
}

/** Rain running over a planet, carving it. One value per cell in each map. */
export interface ErosionEngine {
  readonly kind: EngineKind
  readonly terrain: Float32Array
  readonly water: Float32Array
  /** Water falling, or evaporating where negative, in each step. */
  readonly rain: Float32Array
  /** Water flows, picks soil up and lays it down, everywhere once. */
  step(): void
}

/** Light bent by a black hole, one ray per point of a grid. */
export interface LightEngine {
  readonly kind: EngineKind
  /**
   * Four values per ray: one over the distance at which it meets the plane of
   * the disc the first, second and third time, and the angle it leaves at.
   */
  readonly rays: Float32Array
  /** Traces every ray again, for a camera described by `VIEW` numbers. */
  trace(view: Float32Array, width: number, height: number): void
}
