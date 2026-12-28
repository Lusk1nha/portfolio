//! All-pairs gravity, four sources per instruction. The TypeScript engine in
//! `src/infrastructure/lab/typescriptEngine.ts` does the same work, and a
//! contract test keeps the two in step.
//!
//! State is five runs of `count` values: x, y, velocity x, velocity y, mass.

use core::arch::wasm32::*;

const MAX: usize = 8_192;
const LANES: usize = 4;
/// Keeps the pull finite when two bodies pass through each other.
const SOFTENING: f32 = 40.0;

static mut STATE: [f32; MAX * 5] = [0.0; MAX * 5];

/// Where the host writes the initial state and reads each frame.
#[no_mangle]
pub extern "C" fn state() -> *mut f32 {
    core::ptr::addr_of_mut!(STATE).cast()
}

fn sum(v: v128) -> f32 {
    f32x4_extract_lane::<0>(v)
        + f32x4_extract_lane::<1>(v)
        + f32x4_extract_lane::<2>(v)
        + f32x4_extract_lane::<3>(v)
}

/// `count` is a multiple of `LANES`; anything beyond is left alone.
#[no_mangle]
pub extern "C" fn step(count: usize) {
    let count = count.min(MAX) / LANES * LANES;
    let softening = f32x4_splat(SOFTENING);
    // SAFETY: the module is single threaded, and every access below stays
    // inside one of the five runs of `count` values.
    unsafe {
        let x = state();
        let y = x.add(count);
        let vx = y.add(count);
        let vy = vx.add(count);
        let mass = vy.add(count);

        for i in 0..count {
            let (xi, yi) = (f32x4_splat(*x.add(i)), f32x4_splat(*y.add(i)));
            let (mut ax, mut ay) = (f32x4_splat(0.0), f32x4_splat(0.0));
            for j in (0..count).step_by(LANES) {
                let dx = f32x4_sub(v128_load(x.add(j).cast()), xi);
                let dy = f32x4_sub(v128_load(y.add(j).cast()), yi);
                let squared = f32x4_add(
                    f32x4_add(f32x4_mul(dx, dx), f32x4_mul(dy, dy)),
                    softening,
                );
                let pull = f32x4_div(
                    v128_load(mass.add(j).cast()),
                    f32x4_mul(squared, f32x4_sqrt(squared)),
                );
                ax = f32x4_add(ax, f32x4_mul(dx, pull));
                ay = f32x4_add(ay, f32x4_mul(dy, pull));
            }
            *vx.add(i) += sum(ax);
            *vy.add(i) += sum(ay);
        }
        // Everyone moves only after everyone has been pulled.
        for i in 0..count {
            *x.add(i) += *vx.add(i);
            *y.add(i) += *vy.add(i);
        }
    }
}
