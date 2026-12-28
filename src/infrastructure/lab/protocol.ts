import type { Hole } from "@/domain/lab/galaxy"
import type { EngineKind } from "@/domain/ports/SimulationEngine"

export interface StartOptions {
  readonly bounds: { readonly width: number; readonly height: number }
  /** null asks the runner to find what its engine can keep smooth. */
  readonly count: number | null
  readonly engine: EngineKind
  readonly wasmUrl: string
}

export type SimulationCommand =
  /** Back to the first instant, with this many bodies. Stays paused or not. */
  | { readonly type: "reset"; readonly count: number }
  | { readonly type: "launch"; readonly hole: Hole }
  | { readonly type: "pause" }
  | { readonly type: "resume" }

export type SimulationEvent =
  /** Loaded and drawn, waiting for "resume". `wasmSize` is 0 for TypeScript. */
  | {
      readonly type: "ready"
      readonly count: number
      readonly wasmSize: number
    }
  | {
      readonly type: "stats"
      readonly fps: number
      /** Mean time of one step of gravity, without drawing. */
      readonly stepMs: number
      /** Steps since the start: how far this universe has got. */
      readonly steps: number
    }
  | { readonly type: "fail" }
