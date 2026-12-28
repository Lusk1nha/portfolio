import { MAX_RAYS, VALUES } from "@/domain/lab/blackHole"
import type { LightEngine } from "@/domain/ports/Engine"

// The same constants as wasm/light/src/lib.rs, explained there.
const STRIDE = 0.1
const STEPS = 150
const HORIZON = 0.5
const BEYOND = -0.02

// Every ray advances by the same angles: work their sines out once.
const COS = Float64Array.from({ length: STEPS + 1 }, (_, i) =>
  Math.cos(i * STRIDE)
)
const SIN = Float64Array.from({ length: STEPS + 1 }, (_, i) =>
  Math.sin(i * STRIDE)
)

export function createTypescriptEngine(): LightEngine {
  const rays = new Float32Array(MAX_RAYS * VALUES)

  function trace(view: Float32Array, width: number, height: number) {
    const [distance, eyeUp, outX, outY, outF, upX, upY, upF, wide, tall] = view
    const start = 1 / distance
    const slow = Math.sqrt(1 - 2 * start)
    const half = STRIDE / 2

    for (let row = 0; row < height; row++) {
      const y = ((row + 0.5) / height) * 2 - 1
      for (let column = 0; column < width; column++) {
        const x = ((column + 0.5) / width) * 2 - 1
        // The ray, split into away from the hole and across.
        const px = x * wide
        const py = y * tall
        const length = Math.sqrt(px * px + py * py + 1)
        const away = (x * outX + y * outY + outF) / length
        const rise = (x * upX + y * upY + upF) / length
        const across = Math.sqrt(Math.max(1e-7, 1 - away * away))
        const acrossUp = (rise - away * eyeUp) / across

        let u = start
        let v = (-start * away * slow) / across
        let bend = u * (3 * u - 1)
        let above = eyeUp
        let met = 0
        let leaves = 0
        let fell = false
        const out = (row * width + column) * VALUES

        for (let step = 1; step <= STEPS; step++) {
          const middle = v + bend * half
          const next = u + middle * STRIDE
          bend = next * (3 * next - 1)
          v = middle + bend * half

          const level = eyeUp * COS[step] + acrossUp * SIN[step]
          if (level > 0 !== above > 0 && met < 3) {
            rays[out + met++] = u + ((next - u) * above) / (above - level)
          }
          if (next < 0 && u >= 0) leaves = (step - 1 + u / (u - next)) * STRIDE
          if (next > HORIZON) {
            fell = true
            break
          }
          if (next < BEYOND) break
          u = next
          above = level
        }
        // A meeting that never happened is inside the hole or outside the
        // disc, so that pictures blend towards the right side.
        while (met < 3) rays[out + met++] = fell ? 1 : -1
        rays[out + 3] = leaves
      }
    }
  }

  return { kind: "typescript", rays, trace }
}
