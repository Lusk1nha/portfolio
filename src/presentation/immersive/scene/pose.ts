import type { Diorama, Point, Sign, Solid } from "@/domain/immersive/diorama"
import type { Station, StationId } from "@/domain/immersive/stations"
import { LETTER } from "./signs"

/** Vertical field of view, in degrees: long enough to keep lines calm. */
export const FOV = 32

/** Where the camera is, and the point its small turns go around. */
export interface Pose {
  readonly eye: Point
  readonly target: Point
}

/** The side a stop is seen from, in degrees, and how much of the picture it fills. */
interface Shot {
  /** From the front, growing towards the right. */
  readonly yaw: number
  /** Above the floor. */
  readonly pitch: number
  readonly fill: number
}

const SHOTS: Readonly<Record<StationId, Shot>> = {
  boot: { yaw: 32, pitch: 22, fill: 0.62 },
  projects: { yaw: 34, pitch: 27, fill: 0.86 },
  stack: { yaw: 50, pitch: 31, fill: 0.86 },
  // From the left: from the right, the terminal stands in the way.
  experience: { yaw: -24, pitch: 20, fill: 0.8 },
  contact: { yaw: 26, pitch: 25, fill: 0.86 },
}

const RADIANS = Math.PI / 180

const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

function cornersOf({ at: [x, y, z], size: [w, h, d] }: Solid): Point[] {
  return [-0.5, 0.5].flatMap((across) =>
    [0, 1].flatMap((up) =>
      [-0.5, 0.5].map(
        (deep): Point => [x + across * w, y + up * h, z + deep * d]
      )
    )
  )
}

/** Every letter of the font is as wide as this part of its height. */
const ADVANCE = 0.6

function edgesOf({ text, at: [x, z] }: Sign): Point[] {
  const right = x + text.length * LETTER * ADVANCE
  return [x, right].flatMap((edge): Point[] => [
    [edge, 0, z - LETTER],
    [edge, 0, z],
  ])
}

/** What has to be whole in the picture of a stop: its parts and their names. */
export function subjectOf(station: Station, { solids, signs }: Diorama) {
  const about = ({ part }: Solid | Sign) => station.parts.includes(part)
  return [
    ...solids.filter(about).flatMap(cornersOf),
    ...signs.filter(about).flatMap(edgesOf),
  ]
}

/**
 * The nearest place from which all of the subject is in the picture, whatever
 * its shape. Each corner asks to be inside the four sides of the view; the ones
 * that ask for the most, on opposite sides, settle the middle and the distance.
 */
export function poseOf(
  station: Station,
  diorama: Diorama,
  aspect: number
): Pose {
  const { yaw, pitch, fill } = SHOTS[station.id]
  const [turn, rise] = [yaw * RADIANS, pitch * RADIANS]
  const back: Point = [
    Math.sin(turn) * Math.cos(rise),
    Math.sin(rise),
    Math.cos(turn) * Math.cos(rise),
  ]
  const right: Point = [Math.cos(turn), 0, -Math.sin(turn)]
  const up: Point = [
    -Math.sin(turn) * Math.sin(rise),
    Math.cos(rise),
    -Math.cos(turn) * Math.sin(rise),
  ]
  const tall = Math.tan((FOV / 2) * RADIANS) * fill
  const wide = tall * aspect

  const subject = subjectOf(station, diorama)
  const depths = subject.map((point) => dot(point, back))
  const along = (axis: Point, slope: number) => {
    const most = (sign: number) =>
      Math.max(
        ...subject.map(
          (point, i) => sign * dot(point, axis) + slope * depths[i]
        )
      )
    const [high, low] = [most(1), most(-1)]
    return { middle: (high - low) / 2, away: (high + low) / 2 / slope }
  }
  const [x, y] = [along(right, wide), along(up, tall)]
  const away = Math.max(x.away, y.away)
  const depth = (Math.min(...depths) + Math.max(...depths)) / 2

  const at = (distance: number) =>
    right.map(
      (value, i) => value * x.middle + up[i] * y.middle + back[i] * distance
    ) as unknown as Point
  return { eye: at(away), target: at(depth) }
}
