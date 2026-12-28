import {
  dot,
  lookAt,
  NO_ORBIT,
  normalize,
  polar,
  rayThrough,
  shotAt,
  type Camera,
  type Orbit,
  type ScreenPoint,
  type Vector,
} from "./camera"

/**
 * Distances in planet radii; `sun` is the angle from the camera to the sun, and
 * `aside` how far from the middle of the planet the camera looks.
 */
const SHOTS = [
  { at: 0, distance: 1.7, height: 0.1, sun: 2.3, aside: 0.45 },
  { at: 7, distance: 1.95, height: 0.3, sun: 1.2, aside: 0.1 },
  { at: 20, distance: 1.6, height: 0.36, sun: 0.95, aside: 0.25 },
  { at: 36, distance: 2, height: 0.2, sun: 1.4, aside: 0 },
  { at: 54, distance: 1.7, height: 0.3, sun: 2.25, aside: 0.3 },
  { at: 76, distance: 1.95, height: 0.3, sun: 1.1, aside: 0.1 },
]

/** Where the sun stands, seen from the planet. */
export const SUN: Vector = [0.978, 0, 0.208]

/** How far the planet has turned, as an angle. */
export const spinAt = (seconds: number) => 0.3 + seconds * 0.025

export function planetCamera(
  seconds: number,
  aspect: number,
  { turn, lift }: Orbit = NO_ORBIT
): Camera {
  const { distance, height, sun, aside } = shotAt(SHOTS, seconds)
  // Tall screens step back until most of the planet fits.
  const far = distance * Math.max(1, (1.05 / aspect) ** 0.8)
  const tilt = Math.min(Math.max(height + lift, -1.3), 1.3)
  const eye = polar(far, turn - sun, tilt)
  const beside = turn - sun + Math.PI / 2
  return lookAt(eye, polar(aside, beside, 0), aspect)
}

/**
 * The place on the turning planet under a point of the picture. Beside the
 * planet it is the closest one in sight, so that no throw is lost.
 */
export function onPlanet(
  camera: Camera,
  point: ScreenPoint,
  spin: number
): Vector {
  const { eye } = camera
  const ray = rayThrough(camera, point)
  const a = dot(ray, ray)
  const b = dot(eye, ray)
  const inside = Math.max(b * b - a * (dot(eye, eye) - 1), 0)
  const reach = (-b - Math.sqrt(inside)) / a
  const at = (i: 0 | 1 | 2) => eye[i] + ray[i] * reach
  const [x, y, z] = normalize([at(0), at(1), at(2)])
  return [
    x * Math.cos(spin) + y * Math.sin(spin),
    y * Math.cos(spin) - x * Math.sin(spin),
    z,
  ]
}
