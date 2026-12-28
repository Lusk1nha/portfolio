import { describe, expect, it, vi } from "vitest"
import { createScope } from "./scope"

describe("scope of a scene", () => {
  it("gives back in the opposite order, once", () => {
    const order: string[] = []
    const scope = createScope()
    scope.defer(() => order.push("first"))
    const owned = { dispose: () => order.push("second") }
    expect(scope.own(owned)).toBe(owned)

    scope.dispose()
    scope.dispose()
    expect(order).toEqual(["second", "first"])
  })

  it("stops listening", () => {
    const target = new EventTarget()
    const listener = vi.fn()
    const scope = createScope()
    scope.listen(target, "ping", listener)
    target.dispatchEvent(new Event("ping"))
    scope.dispose()
    target.dispatchEvent(new Event("ping"))
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
