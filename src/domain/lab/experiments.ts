export type ExperimentId = "galaxies" | "planet" | "black-hole"

export interface Experiment {
  readonly id: ExperimentId
  /** The day it went up, as YYYY-MM-DD. */
  readonly date: string
  /** What dragging does: aim a throw, or turn the view. */
  readonly gesture: "aim" | "turn"
  /** Whether there is something to fall into. */
  readonly dive?: boolean
  /** Sizes the visitor can ask for. */
  readonly presets: readonly number[]
  /** Without workers both sides share the page's thread: keep them small. */
  readonly onMainThread: number
  /** When Rust cannot run there is nothing to size the race by. */
  readonly withoutRust: number
}

/**
 * What the lab shows, in order. A new experiment is one record here. Nothing of
 * the experiments themselves is imported: this list is in the first download.
 */
export const EXPERIMENTS: readonly Experiment[] = [
  {
    id: "galaxies",
    gesture: "aim",
    date: "2026-12-27",
    presets: [65_536, 262_144, 524_288],
    onMainThread: 16_384,
    withoutRust: 65_536,
  },
  {
    id: "planet",
    gesture: "turn",
    date: "2026-12-27",
    presets: [131_072, 524_288, 1_179_648],
    onMainThread: 131_072,
    withoutRust: 131_072,
  },
  {
    id: "black-hole",
    gesture: "turn",
    dive: true,
    date: "2026-12-27",
    presets: [65_536, 262_144, 921_600],
    onMainThread: 16_384,
    withoutRust: 65_536,
  },
]

export const presetsOf = (id: ExperimentId) =>
  EXPERIMENTS.find((experiment) => experiment.id === id)!.presets
