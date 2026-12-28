import type { Bounds, Pointer } from "@/domain/lab/particles"
import { STRAND } from "@/domain/lab/particles"
import type { SimulationEngine } from "@/domain/ports/SimulationEngine"

// The same constants as wasm/particles/src/lib.rs.
const ITERATIONS = 4
const DAMPING = 0.995
const FALL = 0.08
const REST = 3

export function createTypescriptEngine(
  initial: Float32Array
): SimulationEngine {
  const state = initial.slice()
  const count = state.length / 4
  const x = state.subarray(0, count)
  const y = state.subarray(count, count * 2)
  const px = state.subarray(count * 2, count * 3)
  const py = state.subarray(count * 3)

  // Link `l` of strand `s` sits at `l * strands + s`, as in the Rust engine.
  const strands = count / STRAND

  function step({ width, height }: Bounds, pointer: Pointer, wind: number) {
    const { radius } = pointer
    // The first run of links holds the pinned heads.
    for (let i = strands; i < count; i++) {
      const vx = (x[i] - px[i]) * DAMPING
      const vy = (y[i] - py[i]) * DAMPING
      px[i] = x[i]
      py[i] = y[i]
      x[i] += vx + wind
      y[i] += vy + FALL

      const dx = x[i] - pointer.x
      const dy = y[i] - pointer.y
      const squared = dx * dx + dy * dy
      if (squared < radius * radius && squared > 0) {
        const distance = Math.sqrt(squared)
        const push = ((radius - distance) / distance) * 0.2
        x[i] += dx * push
        y[i] += dy * push
      }
    }

    for (let pass = 0; pass < ITERATIONS; pass++) {
      for (let link = 1; link < STRAND; link++) {
        // The pinned head never gives way: its neighbour moves twice.
        const pinned = link === 1
        const share = pinned ? 2 : 1
        const end = (link + 1) * strands
        for (let i = link * strands; i < end; i++) {
          const above = i - strands
          const dx = x[i] - x[above]
          const dy = y[i] - y[above]
          const distance = Math.sqrt(dx * dx + dy * dy)
          if (distance === 0) continue
          const pull = ((distance - REST) / distance) * 0.5
          x[i] -= dx * pull * share
          y[i] -= dy * pull * share
          if (!pinned) {
            x[above] += dx * pull
            y[above] += dy * pull
          }
        }
      }
      for (let i = 0; i < count; i++) {
        x[i] = Math.min(Math.max(x[i], 0), width)
        y[i] = Math.min(Math.max(y[i], 0), height)
      }
    }
  }

  return { kind: "typescript", state, step }
}
