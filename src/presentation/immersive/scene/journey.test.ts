import { Box3, Vector3 } from "three"
import { describe, expect, it } from "vitest"
import { createDiorama } from "@/domain/immersive/diorama"
import { STATIONS } from "@/domain/immersive/stations"
import { createJourney, LONGEST, SHORTEST } from "./journey"
import { poseOf } from "./pose"

const FRAME = 1000 / 60
const diorama = createDiorama(7)
const poses = STATIONS.map((station) => poseOf(station, diorama, 16 / 9))
const [boot, projects, , experience] = poses

/** Runs until it rests; says how long it took and where the eye has been. */
function run(journey: ReturnType<typeof createJourney>, from: number) {
  const path: Vector3[] = []
  let now = from
  while (journey.travelling()) {
    journey.tick((now += FRAME))
    path.push(journey.view.eye.clone())
    if (now - from > 5000) throw new Error("never arrives")
  }
  return { took: now - from, path }
}

const pairs = poses.flatMap((from, i) =>
  poses.flatMap((to, j) => (i === j ? [] : [[i, j, from, to] as const]))
)

describe("a way between two stops", () => {
  it.each(pairs)("from %i to %i: on time, exact, clear", (_, __, from, to) => {
    const journey = createJourney(from)
    journey.tick(0)
    journey.travel(to)
    const { took, path } = run(journey, 0)

    expect(took).toBeGreaterThanOrEqual(SHORTEST)
    expect(took).toBeLessThanOrEqual(LONGEST + FRAME)
    expect(journey.view.eye.distanceTo(new Vector3(...to.eye))).toBeLessThan(
      1e-6
    )
    expect(
      journey.view.target.distanceTo(new Vector3(...to.target))
    ).toBeLessThan(1e-6)

    // Nothing comes nearer than what the camera can draw.
    for (const { at, size } of diorama.solids) {
      const box = new Box3().setFromCenterAndSize(
        new Vector3(at[0], at[1] + size[1] / 2, at[2]),
        new Vector3(...size)
      )
      for (const eye of path) {
        expect(box.distanceToPoint(eye)).toBeGreaterThan(1.5)
      }
    }
  })

  it("starts and ends at rest", () => {
    const journey = createJourney(boot)
    journey.tick(0)
    journey.travel(projects)
    const { path } = run(journey, 0)
    const steps = path.slice(1).map((eye, i) => eye.distanceTo(path[i]))
    const fastest = Math.max(...steps)
    expect(steps[0]).toBeLessThan(fastest * 0.05)
    expect(steps.at(-1)).toBeLessThan(fastest * 0.05)
  })
})

it("changes its mind half way without a jolt, and gets there", () => {
  const journey = createJourney(boot)
  journey.tick(0)
  journey.travel(projects)
  const steps: Vector3[] = []
  let now = 0
  const advance = (frames: number) => {
    for (let i = 0; i < frames; i++) {
      const before = journey.view.eye.clone()
      journey.tick((now += FRAME))
      steps.push(journey.view.eye.clone().sub(before))
    }
  }
  advance(40)
  journey.travel(experience)
  advance(10)

  const [before, after] = [steps[39], steps[40]]
  expect(before.length()).toBeGreaterThan(0.02)
  expect(after.distanceTo(before)).toBeLessThan(before.length() * 0.2)

  run(journey, now)
  expect(
    journey.view.eye.distanceTo(new Vector3(...experience.eye))
  ).toBeLessThan(1e-6)
})

it("is there at once when it is placed", () => {
  const journey = createJourney(boot)
  journey.travel(projects)
  journey.place(experience)
  expect(journey.travelling()).toBe(false)
  expect(journey.view.eye.toArray()).toEqual([...experience.eye])
})
