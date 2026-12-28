//! Shared with the TypeScript side: `pnpm wasm` writes these to
//! `src/domain/lab/constants/light.ts`. Change them here only.

/// Rays there is room for.
pub const MAX_RAYS: usize = 1_048_576;
/// Four rays are traced at once, so grids are multiples of this wide.
pub const LANES: usize = 4;
/// Values per ray: three meetings with the disc and the angle it leaves at.
pub const VALUES: usize = 4;
/// Angle travelled in one step.
pub const STRIDE: f32 = 0.1;
/// Enough for light to go around twice.
pub const STEPS: usize = 150;
/// The horizon, as one over its distance.
pub const HORIZON: f32 = 0.5;
/// How far beyond infinity a ray is followed, so that edges stay smooth.
pub const BEYOND: f32 = -0.02;
