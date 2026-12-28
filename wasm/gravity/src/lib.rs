//! Gravity of a few heavy bodies on very many stars, four stars per
//! instruction. The TypeScript engine in
//! `src/infrastructure/lab/typescriptEngine.ts` does the same work, and a
//! contract test keeps the two in step.
//!
//! State is six runs of `count` values: x, y, z and the three velocities. The
//! first `SOURCES` bodies are the heavy ones.

use core::arch::wasm32::*;

const MAX: usize = 524_288;
const SOURCES: usize = 64;
const LANES: usize = 4;

static mut STATE: [f32; MAX * 6] = [0.0; MAX * 6];
/// Mass, then softening squared.
static mut MASSES: [f32; SOURCES * 2] = [0.0; SOURCES * 2];

/// Where the host writes the initial state and reads each frame.
#[no_mangle]
pub extern "C" fn state() -> *mut f32 {
    core::ptr::addr_of_mut!(STATE).cast()
}

#[no_mangle]
pub extern "C" fn sources() -> *mut f32 {
    core::ptr::addr_of_mut!(MASSES).cast()
}

/// `count` is a multiple of `LANES`; anything beyond is left alone.
#[no_mangle]
pub extern "C" fn step(count: usize) {
    let count = count.min(MAX) / LANES * LANES;
    if count < SOURCES {
        return;
    }
    // SAFETY: the module is single threaded, and every access below stays
    // inside one of the runs of `count` or `SOURCES` values.
    unsafe {
        let position = state();
        let velocity = position.add(count * 3);

        // Sources move along with the stars: pull from where they all were.
        // Each value is repeated over the lanes once, not once per star.
        let mut pulling = [[f32x4_splat(0.0); 5]; SOURCES];
        for (j, source) in pulling.iter_mut().enumerate() {
            source[0] = f32x4_splat(*position.add(j));
            source[1] = f32x4_splat(*position.add(count + j));
            source[2] = f32x4_splat(*position.add(count * 2 + j));
            source[3] = f32x4_splat(*sources().add(j));
            source[4] = f32x4_splat(*sources().add(SOURCES + j));
        }

        for i in (0..count).step_by(LANES) {
            let at: [*mut v128; 3] =
                core::array::from_fn(|axis| position.add(count * axis + i).cast());
            let [x, y, z] = at.map(|run| v128_load(run));
            let mut pull = [f32x4_splat(0.0); 3];

            for [sx, sy, sz, mass, softening] in &pulling {
                let dx = f32x4_sub(*sx, x);
                let dy = f32x4_sub(*sy, y);
                let dz = f32x4_sub(*sz, z);
                let squared = f32x4_add(
                    f32x4_add(f32x4_mul(dx, dx), f32x4_mul(dy, dy)),
                    f32x4_add(f32x4_mul(dz, dz), *softening),
                );
                let strength =
                    f32x4_div(*mass, f32x4_mul(squared, f32x4_sqrt(squared)));
                pull[0] = f32x4_add(pull[0], f32x4_mul(dx, strength));
                pull[1] = f32x4_add(pull[1], f32x4_mul(dy, strength));
                pull[2] = f32x4_add(pull[2], f32x4_mul(dz, strength));
            }

            for axis in 0..3 {
                let run: *mut v128 = velocity.add(count * axis + i).cast();
                let moved = f32x4_add(v128_load(run), pull[axis]);
                v128_store(run, moved);
                v128_store(at[axis], f32x4_add(v128_load(at[axis]), moved));
            }
        }
    }
}
