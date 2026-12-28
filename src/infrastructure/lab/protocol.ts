import type { ScreenPoint } from "@/domain/lab/camera"
import type { ExperimentId } from "@/domain/lab/experiments"
import type { EngineKind } from "@/domain/ports/Engine"

/** In canvas pixels. */
export interface Bounds {
  readonly width: number
  readonly height: number
}

export interface StartOptions {
  readonly experiment: ExperimentId
  readonly bounds: Bounds
  /** null asks for what this engine can keep smooth here. */
  readonly size: number | null
  readonly engine: EngineKind
  /** Whether the camera travels, or holds one wide shot. */
  readonly travel: boolean
}

export type SimulationCommand =
  /** Back to the first instant, at this size. Stays paused or not. */
  | { readonly type: "reset"; readonly size: number }
  /** Something thrown from one point of the picture towards another. */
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
      readonly size: number
      readonly wasmSize: number
    }
  | {
      readonly type: "stats"
      readonly fps: number
      /** Mean time of one step of the simulation, without drawing. */
      readonly stepMs: number
      /** Steps since the start: how far this side has got. */
      readonly steps: number
    }
  | { readonly type: "fail" }
