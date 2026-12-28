//! Light around a black hole, four rays per instruction. The TypeScript engine
//! in `src/infrastructure/lab/blackHole/typescriptEngine.ts` does the same
//! work, and a contract test keeps the two in step.
//!
//! A ray stays in one plane through the hole. In it, with `u` one over the
//! distance and `phi` the angle travelled, light obeys u'' = 3u² - u. Without
//! the 3u² it would be a straight line.

#![allow(static_mut_refs)]

use core::arch::wasm32::*;

const MAX: usize = 1_048_576;
const LANES: usize = 4;
const VALUES: usize = 4;
/// Angle travelled in one step.
const STRIDE: f32 = 0.1;
/// Its cosine and sine; the library that knows them is larger than all this.
const COS: f64 = 0.995_004_165_278_025_8;
const SIN: f64 = 0.099_833_416_646_828_15;
/// Enough for light to go around twice.
const STEPS: usize = 150;
/// The horizon, as one over its distance.
const HORIZON: f32 = 0.5;
/// How far beyond infinity a ray is followed, so that edges stay smooth.
const BEYOND: f32 = -0.02;

#[repr(C, align(16))]
struct Rays([f32; MAX * VALUES]);

static mut RAYS: Rays = Rays([0.0; MAX * VALUES]);
static mut VIEW: [f32; 10] = [0.0; 10];

#[no_mangle]
pub extern "C" fn rays() -> *mut f32 {
    unsafe { RAYS.0.as_mut_ptr() }
}
/// Where the host describes the camera: see `viewOf` in the domain.
#[no_mangle]
pub extern "C" fn view() -> *mut f32 {
    unsafe { VIEW.as_mut_ptr() }
}

fn mul_add(a: v128, b: v128, c: v128) -> v128 {
    f32x4_add(f32x4_mul(a, b), c)
}

/// Bending of a ray at `u`.
fn pull(u: v128) -> v128 {
    f32x4_mul(u, f32x4_sub(f32x4_mul(u, f32x4_splat(3.0)), f32x4_splat(1.0)))
}

/// `width` is a multiple of `LANES`.
#[no_mangle]
pub extern "C" fn trace(width: usize, height: usize) {
    if width % LANES != 0 || width * height > MAX {
        return;
    }
    // Every ray advances by the same angles: work their sines out once.
    let mut turns = [(f32x4_splat(1.0), f32x4_splat(0.0)); STEPS + 1];
    let (mut cos, mut sin) = (1.0f64, 0.0f64);
    for turn in turns.iter_mut() {
        *turn = (f32x4_splat(cos as f32), f32x4_splat(sin as f32));
        (cos, sin) = (cos * COS - sin * SIN, sin * COS + cos * SIN);
    }

    let zero = f32x4_splat(0.0);
    let one = f32x4_splat(1.0);
    let half = f32x4_splat(STRIDE * 0.5);
    let stride = f32x4_splat(STRIDE);
    // SAFETY: the module is single threaded, and the check above keeps every
    // write inside `RAYS`.
    unsafe {
        let [distance, eye_up, out_x, out_y, out_f, up_x, up_y, up_f, wide, tall] =
            VIEW.map(|value| f32x4_splat(value));
        let start = f32x4_div(one, distance);
        // Clocks run slower down here, which narrows what we see.
        let slow = f32x4_sqrt(f32x4_sub(one, f32x4_mul(f32x4_splat(2.0), start)));

        for row in 0..height {
            let y = f32x4_splat((row as f32 + 0.5) / height as f32 * 2.0 - 1.0);
            for column in (0..width).step_by(LANES) {
                let x = f32x4_sub(
                    f32x4_mul(
                        f32x4_add(f32x4_splat(column as f32), f32x4(0.5, 1.5, 2.5, 3.5)),
                        f32x4_splat(2.0 / width as f32),
                    ),
                    one,
                );
                // The ray, split into away from the hole and across.
                let (px, py) = (f32x4_mul(x, wide), f32x4_mul(y, tall));
                let length =
                    f32x4_sqrt(mul_add(px, px, mul_add(py, py, one)));
                let away = f32x4_div(
                    mul_add(x, out_x, mul_add(y, out_y, out_f)),
                    length,
                );
                let rise = f32x4_div(mul_add(x, up_x, mul_add(y, up_y, up_f)), length);
                let across = f32x4_sqrt(f32x4_pmax(
                    f32x4_splat(1e-7),
                    f32x4_sub(one, f32x4_mul(away, away)),
                ));
                let across_up =
                    f32x4_div(f32x4_sub(rise, f32x4_mul(away, eye_up)), across);

                let mut u = start;
                let mut v = f32x4_neg(f32x4_div(
                    f32x4_mul(f32x4_mul(start, away), slow),
                    across,
                ));
                let mut bend = pull(u);
                let mut above = eye_up;
                let mut met = [zero; 3];
                let mut has = [zero; 3];
                let mut leaves = zero;
                let mut open = i32x4_splat(-1);
                let mut fell = zero;

                for step in 1..=STEPS {
                    let middle = mul_add(bend, half, v);
                    let next = mul_add(middle, stride, u);
                    bend = pull(next);
                    v = mul_add(bend, half, middle);

                    let (cos, sin) = turns[step];
                    let height = mul_add(eye_up, cos, f32x4_mul(across_up, sin));
                    let crossed = v128_and(
                        open,
                        v128_xor(f32x4_gt(height, zero), f32x4_gt(above, zero)),
                    );
                    if v128_any_true(crossed) {
                        let part = f32x4_div(above, f32x4_sub(above, height));
                        let at = mul_add(f32x4_sub(next, u), part, u);
                        let mut free = crossed;
                        for k in 0..3 {
                            let here = v128_andnot(free, has[k]);
                            met[k] = v128_bitselect(at, met[k], here);
                            has[k] = v128_or(has[k], here);
                            free = v128_andnot(free, here);
                        }
                    }
                    let left = v128_and(
                        open,
                        v128_and(f32x4_lt(next, zero), f32x4_ge(u, zero)),
                    );
                    let part = f32x4_div(u, f32x4_sub(u, next));
                    leaves = v128_bitselect(
                        f32x4_mul(f32x4_add(f32x4_splat((step - 1) as f32), part), stride),
                        leaves,
                        left,
                    );
                    let falls = v128_and(open, f32x4_gt(next, f32x4_splat(HORIZON)));
                    fell = v128_or(fell, falls);
                    open = v128_andnot(
                        v128_andnot(open, falls),
                        f32x4_lt(next, f32x4_splat(BEYOND)),
                    );
                    if !v128_any_true(open) {
                        break;
                    }
                    // Rays that are done stand still, or they would run away.
                    u = v128_bitselect(next, u, open);
                    v = v128_and(v, open);
                    bend = v128_and(bend, open);
                    above = height;
                }

                // A meeting that never happened is inside the hole or outside
                // the disc, so that pictures blend towards the right side.
                let never = v128_bitselect(one, f32x4_splat(-1.0), fell);
                let a = v128_bitselect(met[0], never, has[0]);
                let b = v128_bitselect(met[1], never, has[1]);
                let c = v128_bitselect(met[2], never, has[2]);
                let d = leaves;
                let (ab, ab2) = (
                    i32x4_shuffle::<0, 4, 1, 5>(a, b),
                    i32x4_shuffle::<2, 6, 3, 7>(a, b),
                );
                let (cd, cd2) = (
                    i32x4_shuffle::<0, 4, 1, 5>(c, d),
                    i32x4_shuffle::<2, 6, 3, 7>(c, d),
                );
                let out = rays().add((row * width + column) * VALUES).cast::<v128>();
                v128_store(out, i64x2_shuffle::<0, 2>(ab, cd));
                v128_store(out.add(1), i64x2_shuffle::<1, 3>(ab, cd));
                v128_store(out.add(2), i64x2_shuffle::<0, 2>(ab2, cd2));
                v128_store(out.add(3), i64x2_shuffle::<1, 3>(ab2, cd2));
            }
        }
    }
}
