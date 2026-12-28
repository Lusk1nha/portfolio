/** Room the engines reserve; `MAX` in wasm/particles must match. */
export const MAX_PARTICLES = 16_000

export interface BudgetSignals {
  /** Logical cores, or 0 when the browser does not say. */
  readonly cores: number
  readonly finePointer: boolean
  readonly wide: boolean
  /** The simulation runs in a worker, away from the main thread. */
  readonly offThread: boolean
}

export function particleCount({
  cores,
  finePointer,
  wide,
  offThread,
}: BudgetSignals) {
  if (!offThread) return 1_600
  if (!finePointer || !wide) return 4_000
  return cores >= 8 ? 12_000 : 8_000
}
