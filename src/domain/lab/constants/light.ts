// Written by `pnpm wasm` from wasm/light/src/constants.rs. Do not edit.

/** Rays there is room for. */
export const MAX_RAYS = 1_048_576
/** Four rays are traced at once, so grids are multiples of this wide. */
export const LANES = 4
/** Values per ray: three meetings with the disc and the angle it leaves at. */
export const VALUES = 4
/** Angle travelled in one step. */
export const STRIDE = 0.1
/** Enough for light to go around twice. */
export const STEPS = 150
/** The horizon, as one over its distance. */
export const HORIZON = 0.5
/** How far beyond infinity a ray is followed, so that edges stay smooth. */
export const BEYOND = -0.02
