import { describe, expect, it } from "vitest"
import { asksFirst, chooseTier, gateOf, type ImmersiveSignals } from "./tiers"

const desktop: ImmersiveSignals = {
  webgl2: true,
  lessMotion: false,
  finePointer: true,
  wide: true,
  saveData: false,
}
const phone = { ...desktop, finePointer: false, wide: false }

describe("tier of a device", () => {
  it("gives the whole scene to a desktop and a lighter one to a phone", () => {
    expect(chooseTier(desktop)).toBe("A")
    expect(chooseTier(phone)).toBe("B")
  })

  it("takes unknown memory for unknown, never for little", () => {
    expect(chooseTier({ ...desktop, memory: undefined })).toBe("A")
    expect(chooseTier({ ...desktop, memory: 8 })).toBe("A")
    expect(chooseTier({ ...desktop, memory: 4 })).toBe("B")
    expect(chooseTier({ ...desktop, memory: 2 })).toBe("C")
    expect(chooseTier({ ...phone, memory: 1 })).toBe("C")
  })

  it.each([
    ["less-motion", { lessMotion: true }],
    ["no-webgl2", { webgl2: false }],
  ])("%s leaves only the drawing, on the best machine too", (gate, change) => {
    const signals = { ...desktop, memory: 64, ...change }
    expect(gateOf(signals)).toBe(gate)
    expect(chooseTier(signals)).toBe("0")
  })

  it("asks before a download on a metered or slow network", () => {
    expect(asksFirst(desktop)).toBe(false)
    expect(asksFirst({ ...desktop, network: "4g" })).toBe(false)
    expect(asksFirst({ ...desktop, network: "3g" })).toBe(true)
    expect(asksFirst({ ...desktop, saveData: true })).toBe(true)
  })
})
