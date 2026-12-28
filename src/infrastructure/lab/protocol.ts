import type { ScreenPoint } from "@/domain/lab/camera"
import type { EngineKind } from "@/domain/ports/SimulationEngine"

/** In canvas pixels. */
export interface Bounds {
  readonly width: number
  readonly height: number
}

export interface StartOptions {
  readonly bounds: Bounds
  /** null asks the runner to find what its engine can keep smooth. */
  readonly count: number | null
  readonly engine: EngineKind
  readonly wasmUrl: string
  /** Whether the camera travels, or holds one wide shot. */
  readonly travel: boolean
}

export type SimulationCommand =
  /** Back to the first instant, with this many stars. Stays paused or not. */
  | { readonly type: "reset"; readonly count: number }
  /** A black hole, thrown from one point of the picture towards another. */
  | {
      readonly type: "launch"
      readonly from: ScreenPoint
      readonly to: ScreenPoint
    }
  | { readonly type: "resize"; readonly bounds: Bounds }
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
