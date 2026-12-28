import {
  lookAt,
  polar,
  rayThrough,
  shotAt,
  type Camera,
  type ScreenPoint,
  type Vector,
} from "./camera"

/** Where to look, from how far and how high. */
const SHOTS = [
  { at: 0, x: -185, y: -80, distance: 165, height: 0.62 },
  { at: 2.5, x: -150, y: -70, distance: 215, height: 0.8 },
  { at: 7, x: 0, y: 0, distance: 400, height: 0.95 },
  { at: 11, x: 0, y: 0, distance: 350, height: 0.75 },
  { at: 18, x: 0, y: 0, distance: 380, height: 1.1 },
  { at: 34, x: 0, y: 0, distance: 300, height: 0.5 },
  { at: 60, x: 0, y: 0, distance: 380, height: 0.9 },
]

/**
 * The camera follows real time, so two universes at different instants are
 * still seen from the same place. `centre` is where the cores have drifted to:
 * nowhere, until a black hole drags them along.
 */
export function galaxyCamera(
  seconds: number,
  aspect: number,
  centre: Vector = [0, 0, 0]
): Camera {
  const { x, y, distance, height } = shotAt(SHOTS, seconds)
  const target: Vector = [x + centre[0], y + centre[1], centre[2]]
  // Tall screens step back until the width fits.
  const far = distance * Math.max(1, (1.35 / aspect) ** 0.75)
  const from = polar(far, -1.9 + seconds * 0.045, height)
  return lookAt(
    [target[0] + from[0], target[1] + from[1], target[2] + from[2]],
    target,
    aspect
  )
}

/** Where a point of the picture meets the plane the galaxies move in. */
export function onPlane(camera: Camera, point: ScreenPoint): Vector {
  const { eye } = camera
  const ray = rayThrough(camera, point)
  // Rays that miss the plane, or meet it out of sight, stop at this distance.
  const reach = ray[2] < 0 ? Math.min(-eye[2] / ray[2], 900) : 900
  return [eye[0] + ray[0] * reach, eye[1] + ray[1] * reach, 0]
}
