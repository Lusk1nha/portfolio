import { SOURCES } from "@/domain/lab/constants/gravity"
import { RUNS, type Universe } from "@/domain/lab/galaxy"
import type { GravityEngine } from "@/domain/ports/Engine"

export function createTypescriptEngine(initial: Universe): GravityEngine {
  const state = initial.state.slice()
  const sources = initial.sources.slice()
  const count = state.length / RUNS
  const [x, y, z, vx, vy, vz] = Array.from({ length: RUNS }, (_, run) =>
    state.subarray(count * run, count * (run + 1))
  )
  // Doubles, one source after the other: the fastest of the layouts measured.
  const pulling = new Float64Array(SOURCES * 5)

  function step() {
    // Sources move along with the stars: pull from where they all were.
    for (let j = 0; j < SOURCES; j++) {
      pulling[j * 5] = x[j]
      pulling[j * 5 + 1] = y[j]
      pulling[j * 5 + 2] = z[j]
      pulling[j * 5 + 3] = sources[j]
      pulling[j * 5 + 4] = sources[SOURCES + j]
    }

    for (let i = 0; i < count; i++) {
      const xi = x[i]
      const yi = y[i]
      const zi = z[i]
      let ax = 0
      let ay = 0
      let az = 0
      for (let j = 0; j < pulling.length; j += 5) {
        const dx = pulling[j] - xi
        const dy = pulling[j + 1] - yi
        const dz = pulling[j + 2] - zi
        const squared = dx * dx + dy * dy + dz * dz + pulling[j + 4]
        const strength = pulling[j + 3] / (squared * Math.sqrt(squared))
        ax += dx * strength
        ay += dy * strength
        az += dz * strength
      }
      x[i] = xi + (vx[i] += ax)
      y[i] = yi + (vy[i] += ay)
      z[i] = zi + (vz[i] += az)
    }
  }

  return { kind: "typescript", state, sources, step }
}
