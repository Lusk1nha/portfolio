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

/** Distances in planet radii; `sun` is the angle from the camera to the sun. */
const SHOTS = [
  { at: 0, distance: 2.05, height: 0.12, sun: 2.35 },
  { at: 7, distance: 2.5, height: 0.3, sun: 1.05 },
  { at: 22, distance: 2.15, height: 0.38, sun: 0.75 },
  { at: 40, distance: 2.5, height: 0.25, sun: 1.5 },
  { at: 58, distance: 2.35, height: 0.3, sun: 2.3 },
  { at: 80, distance: 2.5, height: 0.35, sun: 0.9 },
]

/** Where the sun stands, seen from the planet. */
export const SUN: Vector = [0.978, 0, 0.208]

/** How far the planet has turned, as an angle. */
export const spinAt = (seconds: number) => 0.3 + seconds * 0.025

export function planetCamera(seconds: number, aspect: number): Camera {
  const { distance, height, sun } = shotAt(SHOTS, seconds)
  // Tall screens step back until the whole planet fits.
  const far = distance * Math.max(1, (1.05 / aspect) ** 0.8)
  return lookAt(polar(far, -sun, height), [0, 0, 0], aspect)
}

/** The place on the turning planet under a point of the picture, if any. */
export function onPlanet(
  camera: Camera,
  point: ScreenPoint,
  spin: number
): Vector | null {
  const { eye } = camera
  const ray = rayThrough(camera, point)
  const a = dot(ray, ray)
  const b = dot(eye, ray)
  const inside = b * b - a * (dot(eye, eye) - 1)
  if (inside < 0) return null
  const reach = (-b - Math.sqrt(inside)) / a
  const [x, y, z] = [0, 1, 2].map((i) => eye[i] + ray[i] * reach)
  return [
    x * Math.cos(spin) + y * Math.sin(spin),
    y * Math.cos(spin) - x * Math.sin(spin),
    z,
  ]
}
