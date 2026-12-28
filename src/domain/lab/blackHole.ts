import {
  dot,
  lookAt,
  polar,
  rayThrough,
  shotAt,
  type Camera,
  type ScreenPoint,
  type Vector,
} from "./camera"

/**
 * A black hole that does not spin, with distances in units of its mass: the
 * horizon is at 2, light can circle at 3, and matter falls in from 6.
 */
export const INNER = 6
export const OUTER = 23

/** Engines trace four rays at once, so grids are multiples of this wide. */
export const LANES = 4

/** Values per ray: three meetings with the disc and the angle it leaves at. */
export const VALUES = 4

export const MAX_RAYS = 1_048_576
const MIN_RAYS = 16_384

/** The grid of about this many rays that has the shape of the picture. */
export function gridFor(rays: number, aspect: number) {
  const wanted = Math.min(Math.max(rays, MIN_RAYS), MAX_RAYS)
  const width = Math.max(
    Math.floor(Math.sqrt(wanted * aspect) / LANES) * LANES,
    LANES
  )
  return { width, height: Math.max(Math.floor(wanted / width), 1) }
}

export function calibratedRays(sample: number, sampleMs: number, target = 9) {
  const ideal = (sample * target) / Math.max(sampleMs, 0.01)
  const whole = Math.round(ideal / 4_096) * 4_096
  return Math.min(Math.max(whole, MIN_RAYS), MAX_RAYS)
}

const SHOTS = [
  { at: 0, distance: 70, height: 0.62 },
  { at: 7, distance: 34, height: 0.17 },
  { at: 18, distance: 27, height: 0.1 },
  { at: 30, distance: 32, height: 0.55 },
  { at: 42, distance: 21, height: 0.24 },
  { at: 60, distance: 38, height: 0.12 },
  { at: 80, distance: 30, height: 0.3 },
]

export function holeCamera(seconds: number, aspect: number): Camera {
  const { distance, height } = shotAt(SHOTS, seconds)
  // Tall screens step back until the disc fits.
  const far = distance * Math.max(1, (1.5 / aspect) ** 0.7)
  return lookAt(polar(far, 0.6 + seconds * 0.05, height), [0, 0, 0], aspect)
}

/** What an engine needs to know of the camera, in the order it reads it. */
export function viewOf({ eye, right, up, forward, lens }: Camera) {
  const distance = Math.hypot(...eye)
  const out: Vector = [eye[0] / distance, eye[1] / distance, eye[2] / distance]
  return Float32Array.of(
    distance,
    out[2],
    // How far each axis of the picture points away from the hole.
    dot(right, out) / lens[0],
    dot(up, out) / lens[1],
    dot(forward, out),
    // And how far up it points.
    right[2] / lens[0],
    up[2] / lens[1],
    forward[2],
    1 / lens[0],
    1 / lens[1]
  )
}

/** Orbits per second of simulated time, as an angle, at a distance. */
export const orbitAt = (r: number) => 9 / r ** 1.5

export interface Fallen {
  readonly r: number
  /** Where in the disc it fell. */
  readonly angle: number
}

/** The place in the disc under a point of the picture, as if light ran straight. */
export function onDisc(camera: Camera, point: ScreenPoint): Fallen {
  const { eye } = camera
  const ray = rayThrough(camera, point)
  const reach = ray[2] < -1e-3 ? -eye[2] / ray[2] : 0
  const x = eye[0] + ray[0] * reach
  const y = eye[1] + ray[1] * reach
  return {
    r: Math.min(Math.max(Math.hypot(x, y), INNER + 3), OUTER - 4),
    angle: Math.atan2(y, x),
  }
}
