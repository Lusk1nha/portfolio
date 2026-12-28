import type { ScreenPoint } from "@/domain/lab/camera"
import type { Bounds, Launch } from "./protocol"

/** A compiled crate, ready to be called. */
export interface Compiled {
  readonly exports: WebAssembly.Exports
  /** What was really downloaded, in bytes. */
  readonly size: number
}

/** One side of an experiment: an engine and the picture of what it computes. */
export interface World {
  /**
   * The size whose step fits in a frame on this device. Its timed steps also
   * leave the engine's code optimised, whatever size is used afterwards.
   */
  calibrate(): number
  /** What it really works on, which may not be exactly what was asked for. */
  size(): number
  /** Back to the first instant. */
  reset(size: number): void
  /** `passed` is the real time since the last one, in seconds. */
  step(seconds: number, passed: number): void
  /**
   * `seconds` of real time place the camera, so both sides are seen from the
   * same place however far each one has got.
   */
  draw(seconds: number): void
  resize(bounds: Bounds): void
  launch(launch: Launch, seconds: number): void
  /** The visitor turns the view, by this much of the picture. */
  turn?(by: ScreenPoint): void
  dive?(seconds: number): void
  /** The instant that shows it best, for a camera that does not travel. */
  readonly still: number
}

/** What every experiment's module offers the runner. */
export interface WorldModule {
  readonly wasmUrl: string
  /** Without a compiled crate it runs in TypeScript. */
  createWorld(
    canvas: HTMLCanvasElement | OffscreenCanvas,
    compiled: Compiled | null
  ): World
}

/** Mean time of a step, once the code is optimised, in milliseconds. */
export function timeOf(step: () => void, times = 8) {
  for (let i = 0; i < times; i++) step()
  const started = performance.now()
  for (let i = 0; i < times; i++) step()
  return (performance.now() - started) / times
}
