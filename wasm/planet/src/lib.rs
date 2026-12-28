//! Water running over a planet, four cells per instruction. The TypeScript
//! engine in `src/infrastructure/lab/planet/typescriptEngine.ts` does the same
//! work, and a contract test keeps the two in step.
//!
//! Each cell passes water to its four neighbours through pipes (Mei et al.,
//! 2007). Water carries silt: fast water tears soil away, slow water drops it.

#![allow(static_mut_refs)]

use core::arch::wasm32::*;

const WIDEST: usize = 1_536;
const MAX: usize = WIDEST * 768;
const LANES: usize = 4;

/// How readily a difference in level turns into flow.
const PULL: f32 = 0.22;
/// What is left of a flow after one step.
const DRAG: f32 = 0.985;
/// Silt that running water can hold.
const CAPACITY: f32 = 2.6;
/// Share of the missing silt taken, or of the excess dropped, in one step.
const EXCHANGE: f32 = 0.08;
/// A drop to the next cell larger than this slides down.
const STEEP: f32 = 0.8;
const SLIDE: f32 = 0.06;
/// Water evens out the ground under it, down to this depth.
const SOAK: f32 = 0.2;
const SOFTEN: f32 = 0.5;
/// Below this a flow is nothing; it also keeps numbers from becoming so small
/// that processors slow down.
const STILL: f32 = 1e-7;

#[repr(C, align(16))]
struct Map([f32; MAX]);
#[repr(C, align(16))]
struct Rows([[f32; WIDEST]; 4]);

static mut TERRAIN: Map = Map([0.0; MAX]);
static mut WATER: Map = Map([0.0; MAX]);
static mut RAIN: Map = Map([0.0; MAX]);
static mut SILT: Map = Map([0.0; MAX]);
/// Flow leaving each cell: left, right, up, down.
static mut FLOW: [Map; 4] = [const { Map([0.0; MAX]) }; 4];
/// Only the rows around the current one are ever needed.
static mut MURK: Rows = Rows([[0.0; WIDEST]; 4]);
static mut SLIP: Rows = Rows([[0.0; WIDEST]; 4]);
/// Water the clouds are meant to drop in one step, and the share of it that
/// the sea really gave up in the last one.
static mut CLOUDS: f64 = 0.0;
static mut SHOWER: f32 = 1.0;

#[no_mangle]
pub extern "C" fn terrain() -> *mut f32 {
    unsafe { TERRAIN.0.as_mut_ptr() }
}
#[no_mangle]
pub extern "C" fn water() -> *mut f32 {
    unsafe { WATER.0.as_mut_ptr() }
}
#[no_mangle]
pub extern "C" fn rain() -> *mut f32 {
    unsafe { RAIN.0.as_mut_ptr() }
}

/// A new planet: nothing flows and nothing is carried yet.
#[no_mangle]
pub extern "C" fn settle(cells: usize) {
    unsafe {
        CLOUDS = RAIN.0[..cells.min(MAX)]
            .iter()
            .map(|&rain| rain.max(0.0) as f64)
            .sum();
        SHOWER = 1.0;
        SILT.0.fill(0.0);
        for run in FLOW.iter_mut() {
            run.0.fill(0.0);
        }
    }
}

#[inline(always)]
unsafe fn load(at: *const f32) -> v128 {
    v128_load(at.cast())
}
#[inline(always)]
unsafe fn store(at: *mut f32, value: v128) {
    v128_store(at.cast(), value)
}
/// The four values one column to the left; the map wraps around.
#[inline(always)]
unsafe fn left(row: *const f32, x: usize, width: usize) -> v128 {
    if x > 0 {
        load(row.add(x - 1))
    } else {
        i32x4_shuffle::<3, 4, 5, 6>(v128_load32_splat(row.add(width - 1).cast()), load(row))
    }
}
#[inline(always)]
unsafe fn right(row: *const f32, x: usize, width: usize) -> v128 {
    if x + LANES < width {
        load(row.add(x + 1))
    } else {
        i32x4_shuffle::<1, 2, 3, 4>(load(row.add(x)), v128_load32_splat(row.cast()))
    }
}

fn sum4(a: v128, b: v128, c: v128, d: v128) -> v128 {
    f32x4_add(f32x4_add(a, b), f32x4_add(c, d))
}

/// Works out where the water of one row wants to go.
#[inline(always)]
unsafe fn push(y: usize, width: usize, height: usize) {
    let row = y * width;
    let above = if y > 0 { row - width } else { row };
    let below = if y + 1 < height { row + width } else { row };
    let (ground, water) = (terrain(), water());
    let murk = MURK.0[y % 4].as_mut_ptr();
    let slip = SLIP.0[y % 4].as_mut_ptr();
    let zero = f32x4_splat(0.0);

    for x in (0..width).step_by(LANES) {
        let i = row + x;
        let here = load(ground.add(i));
        let depth = load(water.add(i));
        let level = f32x4_add(here, depth);
        let around = [
            (left(ground.add(row), x, width), left(water.add(row), x, width)),
            (right(ground.add(row), x, width), right(water.add(row), x, width)),
            (load(ground.add(above + x)), load(water.add(above + x))),
            (load(ground.add(below + x)), load(water.add(below + x))),
        ];

        let mut flow = [zero; 4];
        for side in 0..4 {
            let (soil, wet) = around[side];
            let drop = f32x4_sub(level, f32x4_add(soil, wet));
            let kept = f32x4_mul(load(FLOW[side].0.as_ptr().add(i)), f32x4_splat(DRAG));
            let next = f32x4_add(kept, f32x4_mul(drop, f32x4_splat(PULL)));
            flow[side] = v128_and(next, f32x4_gt(next, f32x4_splat(STILL)));
        }
        // No cell gives away more than it has.
        let wanted = sum4(flow[0], flow[1], flow[2], flow[3]);
        let share = f32x4_pmin(
            f32x4_splat(1.0),
            f32x4_div(depth, f32x4_add(wanted, f32x4_splat(1e-6))),
        );
        for side in 0..4 {
            store(FLOW[side].0.as_mut_ptr().add(i), f32x4_mul(flow[side], share));
        }

        let silt = load(SILT.0.as_ptr().add(i));
        store(murk.add(x), f32x4_div(silt, f32x4_add(depth, f32x4_splat(1e-4))));

        // Both cells of a pair work out the same exchange, so no soil is made
        // or lost.
        let shallow = f32x4_pmin(depth, f32x4_splat(SOAK));
        let traded = around.map(|(soil, wet)| {
            let rise = f32x4_sub(soil, here);
            let excess = f32x4_add(
                f32x4_pmax(zero, f32x4_sub(rise, f32x4_splat(STEEP))),
                f32x4_pmin(zero, f32x4_add(rise, f32x4_splat(STEEP))),
            );
            let soaked = f32x4_mul(f32x4_pmin(shallow, wet), f32x4_splat(SOFTEN));
            f32x4_add(f32x4_mul(excess, f32x4_splat(SLIDE)), f32x4_mul(rise, soaked))
        });
        store(slip.add(x), sum4(traded[0], traded[1], traded[2], traded[3]));
    }
}

/// Moves the water and the silt of one row, and the ground with them. Returns
/// the water that evaporated.
#[inline(always)]
unsafe fn carry(y: usize, width: usize, height: usize) -> f64 {
    let row = y * width;
    let up = if y > 0 { y - 1 } else { y };
    let down = if y + 1 < height { y + 1 } else { y };
    let (above, below) = (up * width, down * width);
    let murk = MURK.0[y % 4].as_ptr();
    let murk_up = MURK.0[up % 4].as_ptr();
    let murk_down = MURK.0[down % 4].as_ptr();
    let slip = SLIP.0[y % 4].as_ptr();
    let flow = |side: usize| FLOW[side].0.as_ptr();
    // Nothing comes from beyond a pole, and nothing ever flows towards it.
    let from_up = flow(if y > 0 { 3 } else { 2 });
    let from_down = flow(if y + 1 < height { 2 } else { 3 });
    let shower = f32x4_splat(SHOWER);
    let zero = f32x4_splat(0.0);
    let mut dried = zero;

    for x in (0..width).step_by(LANES) {
        let i = row + x;
        let out = [0, 1, 2, 3].map(|side| load(flow(side).add(i)));
        let into = [
            left(flow(1).add(row), x, width),
            right(flow(0).add(row), x, width),
            load(from_up.add(above + x)),
            load(from_down.add(below + x)),
        ];
        let leaving = sum4(out[0], out[1], out[2], out[3]);
        let arriving = sum4(into[0], into[1], into[2], into[3]);
        let depth = f32x4_pmax(
            zero,
            f32x4_add(f32x4_sub(load(water().add(i)), leaving), arriving),
        );

        let brought = sum4(
            f32x4_mul(into[0], left(murk, x, width)),
            f32x4_mul(into[1], right(murk, x, width)),
            f32x4_mul(into[2], load(murk_up.add(x))),
            f32x4_mul(into[3], load(murk_down.add(x))),
        );
        let taken = f32x4_mul(load(murk.add(x)), leaving);
        let silt = f32x4_pmax(
            zero,
            f32x4_add(f32x4_sub(load(SILT.0.as_ptr().add(i)), taken), brought),
        );

        let east = f32x4_sub(f32x4_add(into[0], out[1]), f32x4_add(into[1], out[0]));
        let south = f32x4_sub(f32x4_add(into[2], out[3]), f32x4_add(into[3], out[2]));
        let speed = f32x4_sqrt(f32x4_add(f32x4_mul(east, east), f32x4_mul(south, south)));
        // The bed of deep water is sheltered.
        let holds = f32x4_div(
            f32x4_mul(speed, f32x4_splat(CAPACITY)),
            f32x4_add(f32x4_splat(1.0), depth),
        );
        let traded = f32x4_mul(f32x4_sub(holds, silt), f32x4_splat(EXCHANGE));

        let ground = load(terrain().add(i));
        store(
            terrain().add(i),
            f32x4_add(f32x4_sub(ground, traded), load(slip.add(x))),
        );
        store(SILT.0.as_mut_ptr().add(i), f32x4_add(silt, traded));
        let sky = load(rain().add(i));
        let falls = f32x4_mul(f32x4_pmax(zero, sky), shower);
        let dries = f32x4_pmin(f32x4_pmax(zero, f32x4_neg(sky)), depth);
        dried = f32x4_add(dried, dries);
        store(water().add(i), f32x4_add(f32x4_sub(depth, dries), falls));
    }
    let mut lanes = [0.0f32; LANES];
    v128_store(lanes.as_mut_ptr().cast(), dried);
    lanes.iter().map(|&lane| lane as f64).sum()
}

/// `width` is a multiple of `LANES`, no larger than `WIDEST`.
#[no_mangle]
pub extern "C" fn step(width: usize, height: usize) {
    if width > WIDEST || width % LANES != 0 || width * height > MAX || height == 0 {
        return;
    }
    // SAFETY: the module is single threaded, and the check above keeps every
    // access inside the maps.
    unsafe {
        // A row is carried as soon as the next one has pushed, while both are
        // still in the processor's cache.
        let mut dried = 0.0;
        for y in 0..height {
            push(y, width, height);
            if y > 0 {
                dried += carry(y - 1, width, height);
            }
        }
        dried += carry(height - 1, width, height);
        // What the sea gave up in this step falls in the next.
        SHOWER = if CLOUDS > 0.0 { (dried / CLOUDS) as f32 } else { 0.0 };
    }
}
