import type { Mark, Point, Solid, Tone } from "@/domain/immersive/diorama"

/** What a corner is painted with; the theme turns it into a colour. */
export interface Paint {
  readonly tone: Tone | "trail"
  readonly project?: number
}

/** How much light reaches a point: 1 is all of it. Baked, never computed live. */
export type Shade = (point: Point, normal: Point) => number

const FULL: Shade = () => 1

const minus = (a: Point, b: Point): Point => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
]
const cross = (a: Point, b: Point): Point => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a: Point): Point => {
  const length = Math.hypot(...a)
  return [a[0] / length, a[1] / length, a[2] / length]
}

/** Many flat faces in one piece, so that they are drawn in one call. */
export function createSurface() {
  const positions: number[] = []
  const normals: number[] = []
  const shades: number[] = []
  const paints: Paint[] = []

  /**
   * A flat convex face looking `outwards`, whatever the order of its corners.
   * With `soft`, each corner has its own normal and the face looks round.
   */
  function face(
    corners: readonly Point[],
    outwards: Point,
    paint: Paint,
    shade: Shade = FULL,
    soft?: readonly Point[]
  ) {
    const normal = unit(
      cross(minus(corners[1], corners[0]), minus(corners[2], corners[0]))
    )
    const inside = dot(normal, outwards) < 0
    const flat: Point = inside ? [-normal[0], -normal[1], -normal[2]] : normal
    for (let i = 1; i < corners.length - 1; i++) {
      for (const at of inside ? [0, i + 1, i] : [0, i, i + 1]) {
        positions.push(...corners[at])
        normals.push(...(soft?.[at] ?? flat))
        shades.push(shade(corners[at], flat))
        paints.push(paint)
      }
    }
  }

  return { face, positions, normals, shades, paints }
}

export type Surface = ReturnType<typeof createSurface>

/** Edges this wide are cut off: they catch the light a sharp corner cannot. */
const CHAMFER = 0.045

/** A box without its bottom, which nobody sees, and with its edges cut. */
export function addBox(
  { face }: Surface,
  { at, size, tone, project }: Solid,
  shade: Shade
) {
  const paint: Paint = { tone, project }
  const half: Point = [size[0] / 2, size[1] / 2, size[2] / 2]
  const middle: Point = [at[0], at[1] + half[1], at[2]]
  const cut = Math.min(CHAMFER, ...half.map((value) => value * 0.5))

  /** The corner towards `signs`, on the side that looks along `axis`. */
  const corner = (signs: Point, axis: number) =>
    middle.map(
      (value, i) => value + signs[i] * (half[i] - (i === axis ? 0 : cut))
    ) as unknown as Point

  const sides = [-1, 1]
  for (const axis of [0, 1, 2]) {
    const [u, v] = [(axis + 1) % 3, (axis + 2) % 3]
    const towards = (a: number, b: number, c: number) => {
      const signs = [0, 0, 0]
      signs[axis] = a
      signs[u] = b
      signs[v] = c
      return signs as unknown as Point
    }
    for (const side of sides) {
      // Below there is always something it stands on.
      if (axis === 1 && side < 0) continue
      const ring = [towards(side, -1, -1), towards(side, 1, -1)]
      ring.push(towards(side, 1, 1), towards(side, -1, 1))
      face(
        ring.map((signs) => corner(signs, axis)),
        towards(side, 0, 0),
        paint,
        shade
      )
    }
    // The four edges that run along this axis.
    for (const a of sides) {
      for (const b of sides) {
        const [near, far] = [towards(-1, a, b), towards(1, a, b)]
        face(
          [corner(near, u), corner(far, u), corner(far, v), corner(near, v)],
          towards(0, a, b),
          paint,
          shade
        )
      }
    }
  }
  for (const x of sides) {
    for (const y of sides) {
      for (const z of sides) {
        const signs: Point = [x, y, z]
        face(
          [corner(signs, 0), corner(signs, 1), corner(signs, 2)],
          signs,
          paint,
          shade
        )
      }
    }
  }
}

const SEGMENTS = 48

/** A standing cylinder, round to the light, with its rim cut. */
export function addCylinder(
  { face }: Surface,
  { at: [x, y, z], size: [w, h], tone }: Solid,
  shade: Shade
) {
  const paint: Paint = { tone }
  const cut = Math.min(CHAMFER, h / 4)
  const around = (i: number): Point => {
    const turn = (i / SEGMENTS) * Math.PI * 2
    return [Math.cos(turn), 0, Math.sin(turn)]
  }
  const ring = (radius: number, height: number, [cos, , sin]: Point): Point => [
    x + cos * radius,
    y + height,
    z + sin * radius,
  ]
  const top: Point[] = []
  for (let i = 0; i < SEGMENTS; i++) {
    const [a, b] = [around(i), around(i + 1)]
    const [low, high] = [h - cut, h]
    const outwards: Point = [a[0] + b[0], 0, a[2] + b[2]]
    face(
      [
        ring(w / 2, 0, a),
        ring(w / 2, 0, b),
        ring(w / 2, low, b),
        ring(w / 2, low, a),
      ],
      outwards,
      paint,
      shade,
      [a, b, b, a]
    )
    face(
      [
        ring(w / 2, low, a),
        ring(w / 2, low, b),
        ring(w / 2 - cut, high, b),
        ring(w / 2 - cut, high, a),
      ],
      [outwards[0], 2, outwards[2]],
      paint,
      shade
    )
    top.push(ring(w / 2 - cut, high, a))
  }
  face(top, [0, 1, 0], paint, shade)
}

/** What is drawn on the front of a solid, a hair before it. */
export function addMark(
  { face }: Surface,
  { at: [x, y, z], size: [w, h, d], project }: Solid,
  { from, to, tone }: Mark
) {
  // A screen lies under what is written on it.
  const front = z + d / 2 + (tone === "panel" ? 0.006 : 0.014)
  const corner = (across: number, down: number): Point => [
    x + (across - 0.5) * w,
    y + (1 - down) * h,
    front,
  ]
  face(
    [
      corner(from[0], from[1]),
      corner(to[0], from[1]),
      corner(to[0], to[1]),
      corner(from[0], to[1]),
    ],
    [0, 0, 1],
    { tone, project }
  )
}

const DASH = 0.22
const GAP = 0.2
const TRACK = 0.07

/** A way on the floor, in dashes that turn its corners with it. */
export function addTrail(
  { face }: Surface,
  points: readonly (readonly [x: number, z: number])[]
) {
  points.slice(1).forEach(([toX, toZ], i) => {
    const [fromX, fromZ] = points[i]
    const length = Math.hypot(toX - fromX, toZ - fromZ)
    const [dx, dz] = [(toX - fromX) / length, (toZ - fromZ) / length]
    for (let start = 0; start < length; start += DASH + GAP) {
      const end = Math.min(start + DASH, length)
      const corner = (along: number, side: number): Point => [
        fromX + dx * along - dz * side * (TRACK / 2),
        0.012,
        fromZ + dz * along + dx * side * (TRACK / 2),
      ]
      face(
        [corner(start, -1), corner(end, -1), corner(end, 1), corner(start, 1)],
        [0, 1, 0],
        { tone: "trail" }
      )
    }
  })
}
