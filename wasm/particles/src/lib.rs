//! Verlet particles in strands, each pinned by its first one and swayed by wind.
//! The TypeScript engine in `src/infrastructure/lab/typescriptEngine.ts` does
//! the same work, and a contract test keeps the two in step.
//!
//! State is four runs of `count` values: x, y, previous x, previous y. Within a
//! run, link `l` of strand `s` sits at `l * strands + s`, so the same link of
//! four neighbouring strands loads into one SIMD register. Strands never touch
//! each other, which is what makes solving them side by side exact.

use core::arch::wasm32::*;

const MAX: usize = 16_000;
const STRAND: usize = 8;
const LANES: usize = 4;
const ITERATIONS: usize = 4;
const DAMPING: f32 = 0.995;
const FALL: f32 = 0.08;
const REST: f32 = 3.0;

static mut STATE: [f32; MAX * 4] = [0.0; MAX * 4];

/// Where the host writes the initial state and reads each frame.
#[no_mangle]
pub extern "C" fn state() -> *mut f32 {
    core::ptr::addr_of_mut!(STATE).cast()
}

/// # Safety
/// `at + LANES` must not pass the end of the state.
#[inline(always)]
unsafe fn load(at: *const f32) -> v128 {
    v128_load(at.cast())
}

/// # Safety
/// As [`load`].
#[inline(always)]
unsafe fn store(at: *mut f32, value: v128) {
    v128_store(at.cast(), value);
}

/// `count` is a multiple of `STRAND * LANES`; anything beyond is left alone.
#[no_mangle]
#[allow(clippy::too_many_arguments)]
pub extern "C" fn step(
    count: usize,
    width: f32,
    height: f32,
    mx: f32,
    my: f32,
    radius: f32,
    wind: f32,
) {
    let strands = count.min(MAX) / (STRAND * LANES) * LANES;
    let count = strands * STRAND;
    // SAFETY: the module is single threaded, and every access below is four
    // values starting at most at `count - LANES` within one of the four runs.
    unsafe {
        let x = state();
        let y = x.add(count);
        let px = y.add(count);
        let py = px.add(count);
        integrate([x, y, px, py], strands, count, [mx, my, radius, wind]);
        for _ in 0..ITERATIONS {
            constrain(x, y, strands);
            clamp(x, count, width);
            clamp(y, count, height);
        }
    }
}

/// Moves every particle but the pinned heads by its velocity, wind and fall,
/// then pushes it away from the pointer.
unsafe fn integrate(
    [x, y, px, py]: [*mut f32; 4],
    strands: usize,
    count: usize,
    [mx, my, radius, wind]: [f32; 4],
) {
    let damping = f32x4_splat(DAMPING);
    let fall = f32x4_splat(FALL);
    let wind = f32x4_splat(wind);
    let (mx, my) = (f32x4_splat(mx), f32x4_splat(my));
    let reach = f32x4_splat(radius);
    let reach_squared = f32x4_splat(radius * radius);
    let strength = f32x4_splat(0.2);
    let zero = f32x4_splat(0.0);

    for i in (strands..count).step_by(LANES) {
        let (xs, ys) = (load(x.add(i)), load(y.add(i)));
        let vx = f32x4_mul(f32x4_sub(xs, load(px.add(i))), damping);
        let vy = f32x4_mul(f32x4_sub(ys, load(py.add(i))), damping);
        store(px.add(i), xs);
        store(py.add(i), ys);
        let xs = f32x4_add(xs, f32x4_add(vx, wind));
        let ys = f32x4_add(ys, f32x4_add(vy, fall));

        let dx = f32x4_sub(xs, mx);
        let dy = f32x4_sub(ys, my);
        let squared = f32x4_add(f32x4_mul(dx, dx), f32x4_mul(dy, dy));
        let near = v128_and(f32x4_lt(squared, reach_squared), f32x4_gt(squared, zero));
        let distance = f32x4_sqrt(squared);
        let push = f32x4_mul(f32x4_div(f32x4_sub(reach, distance), distance), strength);
        // Lanes out of reach get no push, whatever the division gave them.
        let push = v128_and(push, near);
        store(x.add(i), f32x4_add(xs, f32x4_mul(dx, push)));
        store(y.add(i), f32x4_add(ys, f32x4_mul(dy, push)));
    }
}

/// Brings neighbours back to their distance, one link of four strands at a time.
unsafe fn constrain(x: *mut f32, y: *mut f32, strands: usize) {
    let rest = f32x4_splat(REST);
    let half = f32x4_splat(0.5);
    let zero = f32x4_splat(0.0);

    for link in 1..STRAND {
        // The pinned head never gives way: its neighbour moves twice.
        let pinned = link == 1;
        let share = f32x4_splat(if pinned { 2.0 } else { 1.0 });
        for first in (link * strands..(link + 1) * strands).step_by(LANES) {
            let above = first - strands;
            let (xs, ys) = (load(x.add(first)), load(y.add(first)));
            let (ax, ay) = (load(x.add(above)), load(y.add(above)));
            let dx = f32x4_sub(xs, ax);
            let dy = f32x4_sub(ys, ay);
            let distance = f32x4_sqrt(f32x4_add(f32x4_mul(dx, dx), f32x4_mul(dy, dy)));
            let pull = f32x4_mul(f32x4_div(f32x4_sub(distance, rest), distance), half);
            let pull = v128_and(pull, f32x4_gt(distance, zero));
            let (cx, cy) = (f32x4_mul(dx, pull), f32x4_mul(dy, pull));

            store(x.add(first), f32x4_sub(xs, f32x4_mul(cx, share)));
            store(y.add(first), f32x4_sub(ys, f32x4_mul(cy, share)));
            if !pinned {
                store(x.add(above), f32x4_add(ax, cx));
                store(y.add(above), f32x4_add(ay, cy));
            }
        }
    }
}

unsafe fn clamp(values: *mut f32, count: usize, limit: f32) {
    let (low, high) = (f32x4_splat(0.0), f32x4_splat(limit));
    for i in (0..count).step_by(LANES) {
        let value = load(values.add(i));
        store(values.add(i), f32x4_pmin(f32x4_pmax(value, low), high));
    }
}
