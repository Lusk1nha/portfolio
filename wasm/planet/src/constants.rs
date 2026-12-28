//! Shared with the TypeScript side: `pnpm wasm` writes these to
//! `src/domain/lab/constants/planet.ts`. Change them here only.

/// Cells around the largest map, which is half as tall.
pub const WIDEST: usize = 1_536;
pub const MAX_CELLS: usize = WIDEST * 768;
/// Four cells are worked on at once, so widths are multiples of this.
pub const LANES: usize = 4;

/// How readily a difference in level turns into flow.
pub const PULL: f32 = 0.22;
/// What is left of a flow after one step.
pub const DRAG: f32 = 0.985;
/// Silt that running water can hold.
pub const CAPACITY: f32 = 2.6;
/// Share of the missing silt taken, or of the excess dropped, in one step.
pub const EXCHANGE: f32 = 0.08;
/// A drop to the next cell larger than this slides down.
pub const STEEP: f32 = 0.8;
pub const SLIDE: f32 = 0.06;
/// Water evens out the ground under it, down to this depth.
pub const SOAK: f32 = 0.2;
pub const SOFTEN: f32 = 0.5;
/// Below this a flow is nothing; it also keeps numbers from becoming so small
/// that processors slow down.
pub const STILL: f32 = 1e-7;
