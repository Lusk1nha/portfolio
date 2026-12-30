/** One dot of the print, from its centre. */
export interface Dot {
  readonly x: number
  readonly y: number
  /** Fades towards the edge of the finger. */
  readonly shape: number
  /** How hard the finger pressed there. */
  readonly ink: number
  /** From the core, 0, to the edge, about 1. */
  readonly far: number
  light: number
}

export interface Print {
  readonly ridges: readonly Dot[][]
  readonly radius: number
  /** Between two dots of a ridge. */
  readonly gap: number
}

export const smooth = (value: number) => {
  const v = Math.min(1, Math.max(0, value))
  return v * v * (3 - 2 * v)
}

/**
 * A fingerprint in dots: every ridge climbs one side, bends around the core and
 * comes down the other, with the small breaks that a real one has.
 */
export function drawPrint(radius: number, random = Math.random): Print {
  const between = (a: number, b: number) => a + random() * (b - a)
  const spacing = Math.max(radius > 150 ? 13.5 : 5.2, radius / 14)
  const gap = Math.max(3.6, spacing * 0.44)
  const scale = radius / 250
  const wobble = (x: number, y: number) =>
    (Math.sin((x / scale) * 0.021 + (y / scale) * 0.013) * 3.6 +
      Math.sin((y / scale) * 0.037 - (x / scale) * 0.017) * 2.3) *
    scale

  const ridges: Dot[][] = []
  for (let n = 0; n * spacing < radius * 1.5; n++) {
    const r = spacing * (n + 0.45)
    const leg = radius * 1.7
    const path: [number, number][] = []
    for (let y = leg; y > 0; y -= 2) {
      path.push([-r * (0.8 + 0.16 * (y / leg) ** 2) - y * 0.1, y])
    }
    for (let a = Math.PI; a > 0; a -= 2 / Math.max(r, 4)) {
      path.push([r * 0.8 * Math.cos(a), -r * 1.06 * Math.sin(a)])
    }
    for (let y = 0; y < leg; y += 2) {
      path.push([r * (0.8 + 0.5 * (y / leg) ** 1.6) - y * 0.04, y])
    }

    const ridge: Dot[] = []
    let walked = 0
    let untilBreak = between(18, 60)
    for (let i = 1; i < path.length; i++) {
      const [px, py] = path[i]
      walked += Math.hypot(px - path[i - 1][0], py - path[i - 1][1])
      if (walked < gap) continue
      walked = 0
      if (--untilBreak < 0 && n > 1) {
        if (untilBreak < -1.5) untilBreak = between(24, 90)
        continue
      }
      const x = px + wobble(px, py)
      const y = py - radius * 0.12 + wobble(py, px)
      const edge = Math.hypot(x / (radius * 0.8), y / (radius * 1.04))
      const shape = smooth((1.02 - edge) * 4.5)
      if (shape < 0.03) continue
      const pressure =
        0.72 +
        0.28 *
          Math.sin((x / scale) * 0.016 + 1.3) *
          Math.cos((y / scale) * 0.012)
      ridge.push({
        x,
        y,
        shape,
        ink: pressure * (1.08 - edge * 0.35),
        far: Math.hypot(x, y + radius * 0.12) / (radius * 1.1),
        light: 0,
      })
    }
    if (ridge.length > 5) ridges.push(ridge)
  }
  return { ridges, radius, gap }
}
