import type { Point, Solid } from "@/domain/immersive/diorama"
import type { Shade } from "./surface"

const smooth = (value: number) => {
  const t = Math.min(Math.max(value, 0), 1)
  return t * t * (3 - 2 * t)
}

/** How far a contact shadow reaches, and how dark it is where it is darkest. */
const REACH = 1.1
const DEPTH = 0.62

/** Tall things throw theirs away from the light, up to this much. */
const LEAN = 0.3
const TALLEST = 2.4

/**
 * Shadows on the floor, worked out once: soft around what stands on it, and
 * leaning to the right and back, away from the main light.
 */
export function groundShade(solids: readonly Solid[]): Shade {
  const standing = solids
    .filter(({ part, at }) => part !== "floor" && at[1] === 0)
    .map(({ at, size }) => {
      const tall = Math.max(
        ...solids
          .filter(
            (other) =>
              Math.abs(other.at[0] - at[0]) < size[0] / 2 &&
              Math.abs(other.at[2] - at[2]) < size[2] / 2
          )
          .map((other) => other.at[1] + other.size[1])
          .filter((height) => height > 0)
      )
      const lean = Math.min(tall, TALLEST) * LEAN
      return {
        left: at[0] - size[0] / 2,
        right: at[0] + size[0] / 2 + lean,
        back: at[2] - size[2] / 2 - lean,
        front: at[2] + size[2] / 2,
      }
    })

  return ([x, , z]) => {
    let light = 1
    for (const { left, right, back, front } of standing) {
      const away = Math.hypot(
        Math.max(left - x, 0, x - right),
        Math.max(back - z, 0, z - front)
      )
      light *= 1 - DEPTH * (1 - smooth(away / REACH))
    }
    // Where many meet it is dark, not black.
    return Math.max(light, 0.24)
  }
}

/** A thing that glows is not lit, but its sides still have to be told apart. */
export const glowShade: Shade = (_, [x, y]) => 0.86 + 0.14 * y - 0.3 * x

/** Less light gets to the foot of a solid than to its head. */
export function footShade({ at }: Solid): Shade {
  return ([, y]: Point) => 0.66 + 0.34 * smooth((y - at[1]) / 0.9)
}
