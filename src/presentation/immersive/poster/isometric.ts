import type { Point, Solid } from "@/domain/immersive/diorama"

export type Flat = readonly [x: number, y: number]

const COS = Math.cos(Math.PI / 6)
const SIN = 0.5

/** Where a point of the world lands on paper; y grows downwards. */
export const project = ([x, y, z]: Point): Flat => [
  (x - z) * COS,
  (x + z) * SIN - y,
]

/** Three faces are seen from here: the top, the front and the right. */
export interface Faces {
  readonly top: readonly Flat[]
  readonly front: readonly Flat[]
  readonly right: readonly Flat[]
}

export function facesOf({ at: [x, y, z], size: [w, h, d] }: Solid): Faces {
  const corner = (right: number, up: number, front: number) =>
    project([x + (right - 0.5) * w, y + up * h, z + (front - 0.5) * d])
  return {
    top: [corner(0, 1, 0), corner(1, 1, 0), corner(1, 1, 1), corner(0, 1, 1)],
    front: [corner(0, 1, 1), corner(1, 1, 1), corner(1, 0, 1), corner(0, 0, 1)],
    right: [corner(1, 1, 1), corner(1, 1, 0), corner(1, 0, 0), corner(1, 0, 1)],
  }
}

/** A standing cylinder: a circle on the floor is an ellipse on paper. */
export function roundOf({ at: [x, y, z], size: [w, h] }: Solid) {
  const [cx, cy] = project([x, y + h, z])
  const spread = (w / 2) * Math.SQRT2
  return { cx, cy, rx: spread * COS, ry: spread * SIN, height: h }
}

/** A point of the front of a solid, in fractions from its top left. */
export function onFront(
  { at: [x, y, z], size: [w, h, d] }: Solid,
  [across, down]: readonly [number, number]
): Flat {
  return project([x + (across - 0.5) * w, y + (1 - down) * h, z + d / 2])
}

/** Whether `a` can never cover `b`: it is behind, below or to the left. */
function isBehind(a: Solid, b: Solid) {
  const end = ({ at, size }: Solid) => [
    at[0] + size[0] / 2,
    at[1] + size[1],
    at[2] + size[2] / 2,
  ]
  const start = ({ at, size }: Solid) => [
    at[0] - size[0] / 2,
    at[1],
    at[2] - size[2] / 2,
  ]
  const [ends, starts] = [end(a), start(b)]
  return ends.some((value, axis) => value <= starts[axis] + 1e-9)
}

/**
 * From the furthest to the nearest, so that each one may be painted over the
 * ones before it. Two solids that do not touch always have an order between
 * them; the ones nothing is waiting behind come first.
 */
export function paintOrder<T extends Solid>(solids: readonly T[]): T[] {
  const waiting = new Set(solids)
  const order: T[] = []
  while (waiting.size > 0) {
    const next =
      [...waiting].find((one) =>
        [...waiting].every(
          (other) =>
            other === one || !isBehind(other, one) || isBehind(one, other)
        )
      ) ?? [...waiting][0]
    waiting.delete(next)
    order.push(next)
  }
  return order
}
