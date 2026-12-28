import { describe, expect, it } from "vitest"
import { createDiorama, QUEUE } from "@/domain/immersive/diorama"
import { packetsOf } from "./packets"

describe("packets", () => {
  const { routes, solids } = createDiorama(7)
  const packets = packetsOf(routes, solids)

  it("start in line exactly where the table puts them", () => {
    const line = packets.filter(({ stops }) => stops > 0)
    const drawn = solids.filter(({ slot }) => slot !== undefined)
    expect(line).toHaveLength(drawn.length)
    line.forEach(({ way, start, reach, height, side }, i) => {
      expect(way[0] + start * reach).toBeCloseTo(drawn[i].at[0])
      expect(way[1]).toBe(drawn[i].at[2])
      expect(height).toBe(drawn[i].at[1])
      expect(side).toBe(drawn[i].size[0])
    })
  })

  it("leave the line at one end and come back at the other", () => {
    const { way, reach } = packets.find(({ stops }) => stops > 0)!
    expect(reach).toBeCloseTo(QUEUE.slots * QUEUE.step)
    expect(way[6] - way[0]).toBeCloseTo(reach)
  })

  it("one for every time a route is taken", () => {
    const turns = routes.flatMap(({ turns }) => turns)
    expect(packets.filter(({ stops }) => stops === 0)).toHaveLength(
      turns.length
    )
  })

  it("refuses a way with more corners than the graphics card is told", () => {
    const points = [0, 1, 2, 3, 4].map((x) => [x, 0] as const)
    expect(() => packetsOf([{ points, turns: [0] }], [])).toThrow(RangeError)
  })
})
