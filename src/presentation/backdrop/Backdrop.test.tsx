import { act, render } from "@testing-library/react"
import { createRef } from "react"
import { MemoryRouter } from "react-router-dom"
import { expect, it, vi } from "vitest"
import { motionPreference } from "@/presentation/motion/motionPreference"
import { Backdrop } from "./Backdrop"

const stopped: boolean[] = []
vi.mock("./blackHole", () => ({
  mountBlackHole: (canvas: HTMLCanvasElement) => () =>
    stopped.push(canvas.isConnected),
}))

it("stops the drawing while its canvas is still on the page", async () => {
  const home = createRef<HTMLDivElement>()
  const { unmount } = render(
    <MemoryRouter>
      <div ref={home} />
      <Backdrop home={home} />
    </MemoryRouter>
  )
  await vi.dynamicImportSettled()

  // Another choice of motion takes another canvas.
  act(() => motionPreference.set("off"))
  await vi.dynamicImportSettled()
  expect(stopped).toEqual([true])

  unmount()
  expect(stopped).toEqual([true, true])
})
