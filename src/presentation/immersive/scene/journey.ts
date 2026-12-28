import { CatmullRomCurve3, Vector3 } from "three"
import type { Pose } from "./pose"

/** Where the camera is right now. */
export interface View {
  readonly eye: Vector3
  readonly target: Vector3
}

export const viewOf = ({ eye, target }: Pose): View => ({
  eye: new Vector3(...eye),
  target: new Vector3(...target),
})

/** How long a way takes, in milliseconds: the shortest and the longest. */
export const SHORTEST = 1300
export const LONGEST = 1600

/** A way this long, in units, takes the longest. */
const FAR = 24

/** How much a way rises over the straight line, per unit of its length. */
const RISE = 0.14

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)

/**
 * One line from `from` to `to`, over the top of things. It leaves at the speed
 * `pace` it was already going at, so that changing one's mind is not a jolt.
 */
function createWay(from: Vector3, to: Vector3, pace: Vector3, rise: number) {
  const middle = from.clone().lerp(to, 0.5)
  middle.y += from.distanceTo(to) * rise
  const curve = new CatmullRomCurve3([from.clone(), middle, to.clone()])
  const push = pace.clone()
  return (t: number, elapsed: number, out: Vector3) => {
    curve.getPoint(ease(t), out)
    // Worth nothing at both ends; at the start, its slope is the old speed.
    out.addScaledVector(push, elapsed * (1 - t) ** 3)
  }
}

/** The camera between stops: at rest, or on its way and ready to turn round. */
export function createJourney(start: Pose) {
  const view = viewOf(start)
  const before = viewOf(start)
  const pace = { eye: new Vector3(), target: new Vector3() }
  let last: number | null = null
  let way: ((now: number) => boolean) | null = null

  return {
    view: view as View,
    travelling: () => way !== null,
    /** Is there at once. */
    place(pose: Pose) {
      way = null
      view.eye.set(...pose.eye)
      view.target.set(...pose.target)
      pace.eye.set(0, 0, 0)
      pace.target.set(0, 0, 0)
    },
    /** Sets out from wherever it is, at the speed it has. */
    travel(pose: Pose) {
      const to = viewOf(pose)
      const eye = createWay(view.eye, to.eye, pace.eye, RISE)
      const target = createWay(view.target, to.target, pace.target, 0)
      const share = Math.min(view.eye.distanceTo(to.eye) / FAR, 1)
      const lasts = SHORTEST + (LONGEST - SHORTEST) * share
      // The last frame drawn is when it left; nothing was seen since.
      let since = last
      way = (now) => {
        since ??= now
        const t = Math.min((now - since) / lasts, 1)
        eye(t, now - since, view.eye)
        target(t, now - since, view.target)
        return t < 1
      }
    },
    tick(now: number) {
      const passed = last === null ? 0 : now - last
      last = now
      if (way === null) return
      before.eye.copy(view.eye)
      before.target.copy(view.target)
      const going = way(now)
      if (!going) way = null
      for (const key of ["eye", "target"] as const) {
        if (going && passed > 0) {
          pace[key].subVectors(view[key], before[key]).divideScalar(passed)
        } else {
          pace[key].set(0, 0, 0)
        }
      }
    },
  }
}
