// Written by `pnpm wasm` from wasm/gravity/src/constants.rs. Do not edit.

/** Stars there is room for. */
export const MAX_STARS = 524_288
/**
 * Bodies heavy enough to pull. They come first in the state and pull each
 * other and every star; the stars are too light to pull back.
 */
export const SOURCES = 64
/** Four stars are pulled at once, so counts are multiples of this. */
export const LANES = 4
