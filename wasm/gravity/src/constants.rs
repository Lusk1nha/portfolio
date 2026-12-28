//! Shared with the TypeScript side: `pnpm wasm` writes these to
//! `src/domain/lab/constants/gravity.ts`. Change them here only.

/// Stars there is room for.
pub const MAX_STARS: usize = 524_288;
/// Bodies heavy enough to pull. They come first in the state and pull each
/// other and every star; the stars are too light to pull back.
pub const SOURCES: usize = 64;
/// Four stars are pulled at once, so counts are multiples of this.
pub const LANES: usize = 4;
