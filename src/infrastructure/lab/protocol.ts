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

/** Something thrown from one point of the picture towards another. */
export interface Launch {
  readonly from: ScreenPoint
  readonly to: ScreenPoint
  /** How long it was held back, from 0 to 1. */
  readonly power: number
}

export type SimulationCommand =
  /** Back to the first instant, at this size. Stays paused or not. */
  | { readonly type: "reset"; readonly size: number }
  | ({ readonly type: "launch" } & Launch)
  /** The view turned by this much of the picture. */
  | ({ readonly type: "turn" } & ScreenPoint)
  /** The camera lets go, where there is something to fall into. */
  | { readonly type: "dive" }
  | { readonly type: "resize"; readonly bounds: Bounds }
  | { readonly type: "pause" }
  | { readonly type: "resume" }

export type SimulationEvent =
  /**
   * Loaded and drawn, waiting for "resume". `size` is the one to ask others
   * for; `wasmSize` is 0 for TypeScript.
   */
  | {
      readonly type: "ready"
      readonly size: number
      readonly wasmSize: number
    }
  | {
      readonly type: "stats"
      readonly fps: number
      /** What it is really working on, after fitting it to the picture. */
      readonly size: number
      /** Mean time of one step of the simulation, without drawing. */
      readonly stepMs: number
      /** Steps since the start: how far this side has got. */
      readonly steps: number
    }
  /** The first picture has had time to reach the screen. */
  | { readonly type: "pictured" }
  /** This much of the turns asked for is now on the screen. */
  | ({ readonly type: "turned" } & ScreenPoint)
  | { readonly type: "fail" }
