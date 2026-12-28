import { PerspectiveCamera, Vector3 } from "three"
import { describe, expect, it } from "vitest"
import { createDiorama, MOST_PROJECTS } from "@/domain/immersive/diorama"
import { STATIONS } from "@/domain/immersive/stations"
import { FOV, poseOf, subjectOf } from "./pose"

const ASPECTS = [21 / 9, 16 / 9, 1, 390 / 355, 390 / 700]

describe.each(STATIONS)("camera of $id", (station) => {
  it.each(
    ASPECTS.flatMap((aspect) => [1, 7, MOST_PROJECTS].map((n) => [aspect, n]))
  )(
    "has all of it in the picture at an aspect of %f, with %i projects",
    (aspect, projects) => {
      const diorama = createDiorama(projects)
      const { eye, target } = poseOf(station, diorama, aspect)
      const camera = new PerspectiveCamera(FOV, aspect, 1, 120)
      camera.position.set(...eye)
      camera.lookAt(...target)
      camera.updateMatrixWorld()

      const seen = subjectOf(station, diorama).map((point) =>
        new Vector3(...point).project(camera)
      )
      const reach = Math.max(
        ...seen.flatMap(({ x, y }) => [Math.abs(x), Math.abs(y)])
      )
      // Whole, and no further away than it takes to be.
      expect(reach).toBeLessThan(0.87)
      expect(reach).toBeGreaterThan(0.6)
      for (const { z } of seen) expect(z).toBeLessThan(1)
    }
  )

  it("stays above the floor however the scene is turned", () => {
    const { eye, target } = poseOf(station, createDiorama(7), 16 / 9)
    const [x, y, z] = eye.map((value, i) => value - target[i])
    const pitch = (Math.atan2(y, Math.hypot(x, z)) * 180) / Math.PI
    expect(pitch).toBeGreaterThan(12 + 2)
  })
})
