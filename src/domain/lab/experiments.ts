export type ExperimentId = "particles"

export interface Experiment {
  readonly id: ExperimentId
  /** The day it went up, as YYYY-MM-DD. */
  readonly date: string
}

/** What the lab shows, newest first. A new experiment is one record here. */
export const EXPERIMENTS: readonly Experiment[] = [
  { id: "particles", date: "2026-12-27" },
]
