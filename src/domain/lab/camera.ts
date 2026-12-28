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

/** The shots, in seconds: where to look, from how far and how high. */
const SHOTS = [
  { at: 0, target: [-185, -80, 0], distance: 165, height: 0.62 },
  { at: 2.5, target: [-150, -70, 0], distance: 215, height: 0.8 },
  { at: 7, target: [0, 0, 0], distance: 400, height: 0.95 },
  { at: 11, target: [0, 0, 0], distance: 350, height: 0.75 },
  { at: 18, target: [0, 0, 0], distance: 380, height: 1.1 },
  { at: 34, target: [0, 0, 0], distance: 300, height: 0.5 },
  { at: 60, target: [0, 0, 0], distance: 380, height: 0.9 },
] as const

const subtract = (a: Vector, b: Vector): Vector => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
]
const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const normalize = (v: Vector): Vector => {
  const length = Math.hypot(...v)
  return [v[0] / length, v[1] / length, v[2] / length]
}

function shotAt(seconds: number) {
  const next = SHOTS.findIndex(({ at }) => at > seconds)
  if (next === -1) return SHOTS[SHOTS.length - 1]
  const from = SHOTS[next - 1]
  const to = SHOTS[next]
  const t = (seconds - from.at) / (to.at - from.at)
  const ease = t * t * (3 - 2 * t)
  const mix = (a: number, b: number) => a + (b - a) * ease
  return {
    target: from.target.map((v, i) => mix(v, to.target[i])) as [
      number,
      number,
      number,
    ],
    distance: mix(from.distance, to.distance),
    height: mix(from.height, to.height),
  }
}

/**
 * The camera follows real time, so two universes at different instants are
 * still seen from the same place. `centre` is where the cores have drifted to:
 * nowhere, until a black hole drags them along.
 */
export function cameraAt(
  seconds: number,
  aspect: number,
  centre: Vector = [0, 0, 0]
): Camera {
  const { target: shot, distance, height } = shotAt(seconds)
  const target: Vector = [
    shot[0] + centre[0],
    shot[1] + centre[1],
    shot[2] + centre[2],
  ]
  // Tall screens step back until the width fits.
  const far = distance * Math.max(1, (1.35 / aspect) ** 0.75)
  const turn = -1.9 + seconds * 0.045
  const eye: Vector = [
    target[0] + Math.cos(turn) * Math.cos(height) * far,
    target[1] + Math.sin(turn) * Math.cos(height) * far,
    target[2] + Math.sin(height) * far,
  ]
  const forward = normalize(subtract(target, eye))
  const right = normalize(cross(forward, [0, 0, 1]))
  return {
    eye,
    forward,
    right,
    up: cross(right, forward),
    lens: [ZOOM / aspect, ZOOM],
  }
}

/** Where a point of the picture meets the plane the galaxies move in. */
export function onPlane(camera: Camera, { x, y }: ScreenPoint): Vector {
  const { eye, right, up, forward, lens } = camera
  const ray = forward.map(
    (f, i) => f + (right[i] * x) / lens[0] + (up[i] * y) / lens[1]
  )
  // Rays that miss the plane, or meet it out of sight, stop at this distance.
  const reach = ray[2] < 0 ? Math.min(-eye[2] / ray[2], 900) : 900
  return [eye[0] + ray[0] * reach, eye[1] + ray[1] * reach, 0]
}
