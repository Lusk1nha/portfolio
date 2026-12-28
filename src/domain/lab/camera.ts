export type Vector = readonly [number, number, number]

export interface Camera {
  readonly eye: Vector
  readonly right: Vector
  readonly up: Vector
  readonly forward: Vector
  /** Scale of the picture along x and y, for any shape of screen. */
  readonly lens: readonly [number, number]
}

/** A point of the picture, both axes from -1 to 1, y upwards. */
export interface ScreenPoint {
  readonly x: number
  readonly y: number
}

const ZOOM = 1.7

export const dot = (a: Vector, b: Vector) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

export const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

export const normalize = (v: Vector): Vector => {
  const length = Math.hypot(...v)
  return [v[0] / length, v[1] / length, v[2] / length]
}

/** A point `distance` from the origin, by its angles; z points up. */
export const polar = (
  distance: number,
  turn: number,
  height: number
): Vector => [
  Math.cos(turn) * Math.cos(height) * distance,
  Math.sin(turn) * Math.cos(height) * distance,
  Math.sin(height) * distance,
]

export function lookAt(eye: Vector, target: Vector, aspect: number): Camera {
  const forward = normalize([
    target[0] - eye[0],
    target[1] - eye[1],
    target[2] - eye[2],
  ])
  const right = normalize(cross(forward, [0, 0, 1]))
  return {
    eye,
    forward,
    right,
    up: cross(right, forward),
    lens: [ZOOM / aspect, ZOOM],
  }
}

/** The same camera looking further up by an angle; half a turn looks back. */
export function tilted(camera: Camera, angle: number): Camera {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const mix = (a: Vector, b: Vector, sin: number): Vector => [
    a[0] * cos + b[0] * sin,
    a[1] * cos + b[1] * sin,
    a[2] * cos + b[2] * sin,
  ]
  const { forward, up } = camera
  return {
    ...camera,
    forward: mix(forward, up, sin),
    up: mix(up, forward, -sin),
  }
}

/** How the visitor has turned the view, as angles around and up. */
export interface Orbit {
  readonly turn: number
  readonly lift: number
}

export const NO_ORBIT: Orbit = { turn: 0, lift: 0 }

/** Direction seen at a point of the picture; as long as it is off centre. */
export function rayThrough(
  { right, up, forward, lens }: Camera,
  { x, y }: ScreenPoint
): Vector {
  const along = (axis: 0 | 1 | 2) =>
    forward[axis] + (right[axis] * x) / lens[0] + (up[axis] * y) / lens[1]
  return [along(0), along(1), along(2)]
}

type Shot = { readonly at: number } & Readonly<Record<string, number>>

/**
 * One value of a list of stops, in seconds, that passes through each of them
 * without ever resting there: easing into every stop would halt the camera.
 */
export function glideAt<S extends Shot>(
  stops: readonly S[],
  key: keyof S,
  seconds: number
) {
  const slope = (i: number) => {
    const [from, to] = [stops[i], stops[i + 1]]
    return from && to ? (to[key] - from[key]) / (to.at - from.at) : 0
  }
  /** Speed at a stop: between those around it, and never past either. */
  const speed = (i: number) => {
    const [before, after] = [slope(i - 1), slope(i)]
    if (i === stops.length - 1) return before
    return before * after > 0 ? (2 * before * after) / (before + after) : 0
  }
  const last = stops.length - 1
  const i = Math.max(
    stops.findLastIndex(({ at }) => at <= seconds),
    0
  )
  if (i === last)
    return stops[last][key] + speed(last) * (seconds - stops[last].at)
  const [from, to] = [stops[i], stops[i + 1]]
  const span = to.at - from.at
  const t = Math.max((seconds - from.at) / span, 0)
  return (
    from[key] * (1 + 2 * t) * (1 - t) ** 2 +
    to[key] * t * t * (3 - 2 * t) +
    speed(i) * span * t * (1 - t) ** 2 +
    speed(i + 1) * span * t * t * (t - 1)
  )
}

/** Eases every value of a list of shots, in seconds, and holds the last one. */
export function shotAt<S extends Shot>(
  shots: readonly S[],
  seconds: number
): S {
  const next = shots.findIndex(({ at }) => at > seconds)
  if (next === -1) return shots[shots.length - 1]
  const from = shots[Math.max(next - 1, 0)]
  const to = shots[next]
  const t = Math.max((seconds - from.at) / (to.at - from.at || 1), 0)
  const ease = t * t * (3 - 2 * t)
  return Object.fromEntries(
    Object.keys(from).map((key) => [
      key,
      from[key] + (to[key] - from[key]) * ease,
    ])
  ) as S
}
