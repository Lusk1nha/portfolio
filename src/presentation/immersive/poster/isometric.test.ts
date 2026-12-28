import { describe, expect, it } from "vitest"
import {
  createDiorama,
  MOST_PROJECTS,
  type Solid,
} from "@/domain/immersive/diorama"
import { STATIONS } from "@/domain/immersive/stations"
import { facesOf, onFront, paintOrder, project } from "./isometric"

const box = (at: Solid["at"], size: Solid["size"] = [1, 1, 1]): Solid => ({
  part: "floor",
  shape: "box",
  at,
  size,
  tone: "body",
})

describe("isometric picture", () => {
  it("sends right and front to opposite sides, and up upwards", () => {
    expect(project([1, 0, 0])[0]).toBeCloseTo(-project([0, 0, 1])[0])
    expect(project([0, 1, 0])).toEqual([0, -1])
  })

  it("puts marks on the face they belong to", () => {
    const solid = box([2, 1, 3], [4, 2, 1])
    const { front } = facesOf(solid)
    expect(onFront(solid, [0, 0])).toEqual(front[0])
    expect(onFront(solid, [1, 1])).toEqual(front[2])
  })

  it("paints what is behind, below and to the left first", () => {
    const [far, near] = [box([0, 0, 0]), box([0, 0, 2])]
    const [low, high] = [box([5, 0, 5]), box([5, 1, 5])]
    const order = paintOrder([high, near, low, far])
    expect(order.indexOf(far)).toBeLessThan(order.indexOf(near))
    expect(order.indexOf(low)).toBeLessThan(order.indexOf(high))
  })

  it.each([1, 7, MOST_PROJECTS])(
    "never paints something over what is in front of it, with %i projects",
    (count) => {
      const order = paintOrder(createDiorama(count).solids)
      const end = (s: Solid, axis: 0 | 2) => s.at[axis] + s.size[axis] / 2
      const start = (s: Solid, axis: 0 | 2) => s.at[axis] - s.size[axis] / 2
      const clearlyBehind = (a: Solid, b: Solid) =>
        end(a, 0) <= start(b, 0) &&
        end(a, 2) <= start(b, 2) &&
        a.at[1] <= b.at[1]
      const wrong = order.flatMap((over, i) =>
        order.slice(0, i).filter((under) => clearlyBehind(over, under))
      )
      expect(wrong).toEqual([])
    }
  )

  it.each(STATIONS)(
    "$id fits what it is about in a square picture",
    ({ parts, look, span }) => {
      const [cx, cy] = project(look)
      const solids = createDiorama(7).solids.filter(({ part }) =>
        parts.includes(part)
      )
      for (const [x, y] of solids.flatMap((solid) =>
        Object.values(facesOf(solid)).flat()
      )) {
        expect(Math.abs(x - cx)).toBeLessThanOrEqual(span / 2)
        expect(Math.abs(y - cy)).toBeLessThanOrEqual(span / 2)
      }
    }
  )
})
