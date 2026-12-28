//! Verlet particles hanging in strands. The TypeScript engine in
//! `src/infrastructure/lab/typescriptEngine.ts` does the same work, and a
//! contract test keeps the two in step.

const MAX: usize = 16_000;
const STRAND: usize = 8;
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

#[no_mangle]
pub extern "C" fn step(count: usize, width: f32, height: f32, mx: f32, my: f32, radius: f32) {
    let count = count.min(MAX);
    // SAFETY: the module is single threaded and nothing else borrows the state
    // while a step runs.
    let all = unsafe { core::slice::from_raw_parts_mut(state(), count * 4) };
    let (x, rest) = all.split_at_mut(count);
    let (y, rest) = rest.split_at_mut(count);
    let (px, py) = rest.split_at_mut(count);

    for i in 0..count {
        let vx = (x[i] - px[i]) * DAMPING;
        let vy = (y[i] - py[i]) * DAMPING;
        px[i] = x[i];
        py[i] = y[i];
        x[i] += vx;
        y[i] += vy + FALL;

        let dx = x[i] - mx;
        let dy = y[i] - my;
        let squared = dx * dx + dy * dy;
        if squared < radius * radius && squared > 0.0 {
            let distance = squared.sqrt();
            let push = (radius - distance) / distance * 0.2;
            x[i] += dx * push;
            y[i] += dy * push;
        }
    }

    for _ in 0..ITERATIONS {
        for i in 1..count {
            if i % STRAND == 0 {
                continue;
            }
            let dx = x[i] - x[i - 1];
            let dy = y[i] - y[i - 1];
            let distance = (dx * dx + dy * dy).sqrt();
            if distance > 0.0 {
                let pull = (distance - REST) / distance * 0.5;
                x[i] -= dx * pull;
                y[i] -= dy * pull;
                x[i - 1] += dx * pull;
                y[i - 1] += dy * pull;
            }
        }
        for i in 0..count {
            x[i] = x[i].clamp(0.0, width);
            y[i] = y[i].clamp(0.0, height);
        }
    }
}
