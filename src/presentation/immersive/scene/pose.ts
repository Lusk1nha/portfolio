import type { Point } from "@/domain/immersive/diorama"
import type { Station } from "@/domain/immersive/stations"

/** Vertical field of view, in degrees: long enough to keep lines calm. */
export const FOV = 32

/** Towards the camera: the angle the drawing is made from. */
const SIDE = 1 / Math.sqrt(3)

/**
 * Where the camera stands for a stop. The same span as in the drawing fits in
 * the shorter side of the picture, so both show the same part of the world.
 */
export function eyeOf({ look, span }: Station, aspect: number): Point {
  const height = span / Math.min(aspect, 1)
  const away = height / 2 / Math.tan((FOV * Math.PI) / 360)
  return look.map((value) => value + away * SIDE) as unknown as Point
}
