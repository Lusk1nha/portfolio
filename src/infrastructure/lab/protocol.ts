import type { Bounds, Pointer } from "@/domain/lab/particles"
import type { EngineKind } from "@/domain/ports/SimulationEngine"

export interface StartOptions {
  readonly bounds: Bounds
  readonly count: number
  readonly engine: EngineKind
  readonly wasmUrl: string
  /** Particle colour as #rrggbb. */
  readonly color: string
}

export type SimulationCommand =
  | { readonly type: "engine"; readonly engine: EngineKind }
  | { readonly type: "pointer"; readonly pointer: Pointer }
  | { readonly type: "color"; readonly color: string }
  | { readonly type: "pause" }
  | { readonly type: "resume" }

export type SimulationEvent =
  /** `wasmSize` is null when the module could not be loaded. */
  | { readonly type: "ready"; readonly wasmSize: number | null }
  | {
      readonly type: "stats"
      readonly engine: EngineKind
      /** Mean time of one simulation step, without drawing. */
      readonly stepMs: number
    }
  | { readonly type: "fail" }
