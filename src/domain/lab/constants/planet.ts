// Written by `pnpm wasm` from wasm/planet/src/constants.rs. Do not edit.

/** Cells around the largest map, which is half as tall. */
export const WIDEST = 1_536
export const MAX_CELLS = WIDEST * 768
/** Four cells are worked on at once, so widths are multiples of this. */
export const LANES = 4
/** How readily a difference in level turns into flow. */
export const PULL = 0.22
/** What is left of a flow after one step. */
export const DRAG = 0.985
/** Silt that running water can hold. */
export const CAPACITY = 2.6
/** Share of the missing silt taken, or of the excess dropped, in one step. */
export const EXCHANGE = 0.08
/** A drop to the next cell larger than this slides down. */
export const STEEP = 0.8
export const SLIDE = 0.06
/** Water evens out the ground under it, down to this depth. */
export const SOAK = 0.2
export const SOFTEN = 0.5
/**
 * Below this a flow is nothing; it also keeps numbers from becoming so small
 * that processors slow down.
 */
export const STILL = 1e-7
