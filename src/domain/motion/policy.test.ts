import { describe, expect, it } from "vitest"
import { type MotionSignals, resolveMotionPolicy } from "./policy"

const DESKTOP: MotionSignals = {
  preference: "system",
  reducedMotion: false,
  saveData: false,
  finePointer: true,
  wide: true,
}

const policy = (signals: Partial<MotionSignals> = {}) =>
  resolveMotionPolicy({ ...DESKTOP, ...signals })

describe("motion policy", () => {
  it("allows everything on a desktop with no restrictions", () => {
    expect(policy()).toEqual({
      animate: true,
      scenery: true,
      engine: true,
      smoothScroll: true,
      pointerEffects: true,
    })
  })

  it("turns everything that moves off for reduced motion", () => {
    // The scenery stays, as a picture that stands still.
    const { scenery, ...moving } = policy({ reducedMotion: true })
    expect(scenery).toBe(true)
    expect(Object.values(moving)).not.toContain(true)
  })

  it("lets the visitor's choice win over the system, both ways", () => {
    expect(policy({ reducedMotion: true, preference: "on" }).animate).toBe(true)
    expect(policy({ preference: "off" }).animate).toBe(false)
  })

  it("keeps CSS motion but loads no engine when saving data", () => {
    const saving = policy({ saveData: true })
    expect(saving.animate).toBe(true)
    expect(saving.engine).toBe(false)
    expect(saving.pointerEffects).toBe(false)
    expect(saving.scenery).toBe(false)
  })

  it.each([{ finePointer: false }, { wide: false }])(
    "keeps phones native with %o",
    (signals) => {
      const phone = policy(signals)
      expect(phone.animate).toBe(true)
      expect(phone.smoothScroll).toBe(false)
      expect(phone.pointerEffects).toBe(false)
      expect(phone.engine).toBe(false)
    }
  )
})
