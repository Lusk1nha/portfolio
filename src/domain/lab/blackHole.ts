import {
  dot,
  lookAt,
  NO_ORBIT,
  polar,
  rayThrough,
  shotAt,
  tilted,
  type Camera,
  type Orbit,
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
  { at: 0, distance: 60, height: 0.75 },
  { at: 6, distance: 25, height: 0.15 },
  { at: 16, distance: 18, height: 0.09 },
  { at: 29, distance: 27, height: 0.62 },
  { at: 42, distance: 16, height: 0.2 },
  { at: 60, distance: 34, height: 0.1 },
  { at: 80, distance: 25, height: 0.25 },
]

/**
 * The way down. Someone hovering this close sees the whole sky shrink into a
 * circle above, so halfway there the camera turns to look back.
 */
const FALL = [
  { at: 0, depth: 0, tilt: 0 },
  { at: 4, depth: 0.1, tilt: 0 },
  { at: 7.5, depth: 0.2, tilt: 1.15 },
  { at: 11, depth: 0.36, tilt: 2.1 },
  { at: 14, depth: 0.55, tilt: 3 },
  { at: 18.5, depth: 0.85, tilt: Math.PI },
]

/** Distance at the end of the fall: a hair above the horizon. */
const BRINK = 2.0015

/** Seconds from letting go to being back in orbit. */
export const DIVE = 19.5
const DARK = 18.4

/** How much light is left during a dive: none while crossing over. */
export function lightAt(diving: number | null) {
  if (diving === null || diving > DIVE + 1.5) return 1
  const out = 1 - (diving - DARK + 1.2) / 1.2
  return Math.min(Math.max(out, (diving - DIVE) / 1.5, 0), 1)
}

/** `diving` is the seconds since the visitor let go, if they did. */
export function holeCamera(
  seconds: number,
  aspect: number,
  { turn, lift }: Orbit = NO_ORBIT,
  diving: number | null = null
): Camera {
  const { distance, height } = shotAt(SHOTS, seconds)
  // Tall screens step back until the disc fits.
  const far = distance * Math.max(1, (1.5 / aspect) ** 0.7)
  const angle = Math.min(Math.max(height + lift, -1.45), 1.45)
  const around = 0.6 + seconds * 0.05 + turn
  const target: Vector = [0, 0, 0]
  if (diving === null || diving > DIVE) {
    return lookAt(polar(far, around, angle), target, aspect)
  }
  const { depth, tilt } = shotAt(FALL, diving)
  // Even steps in depth are even steps towards the horizon, not in distance.
  const near = 2 + (far - 2) ** (1 - depth) * (BRINK - 2) ** depth
  // Clear of the disc on the way down, and faster around as it gets closer.
  const above = angle + (0.5 - angle) * Math.min(depth * 5, 1)
  const eye = polar(near, around + depth * 2.2, above)
  return tilted(lookAt(eye, target, aspect), tilt)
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
    r: Math.min(Math.max(Math.hypot(x, y), INNER + 7), OUTER + 1),
    angle: Math.atan2(y, x),
  }
}
