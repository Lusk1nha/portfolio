import fs from "node:fs"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { SimulationEvent } from "./protocol"
import { createRunner } from "./runner"

let frames: FrameRequestCallback[] = []

const options = {
  bounds: { width: 200, height: 100 },
  count: 80,
  engine: "wasm",
  wasmUrl: "/particles.wasm",
  color: "#ff9f38",
} as const

function fakeCanvas() {
  const image = { data: new Uint8ClampedArray(200 * 100 * 4) }
  const context = { createImageData: () => image, putImageData: vi.fn() }
  return {
    canvas: { getContext: () => context } as unknown as HTMLCanvasElement,
    image,
    context,
  }
}

const tick = (times: number) => {
  for (let i = 0; i < times; i++) frames.shift()?.(0)
}

async function start(response: () => Response) {
  vi.stubGlobal("fetch", async () => response())
  const events: SimulationEvent[] = []
  const { canvas, context, image } = fakeCanvas()
  const runner = await createRunner(canvas, options, (e) => events.push(e))
  return { runner, events, context, image }
}

const module = () =>
  new Response(
    new Uint8Array(fs.readFileSync("src/infrastructure/lab/particles.wasm"))
  )

beforeEach(() => {
  frames = []
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) =>
    frames.push(run)
  )
  vi.stubGlobal("cancelAnimationFrame", () => (frames = []))
})
afterEach(() => vi.unstubAllGlobals())

describe("simulation runner", () => {
  it("reports the module's real size and then the time of a step", async () => {
    const { events, image } = await start(module)
    tick(30)

    expect(events[0]).toEqual({
      type: "ready",
      wasmSize: fs.statSync("src/infrastructure/lab/particles.wasm").size,
    })
    expect(events[1]).toMatchObject({ type: "stats", engine: "wasm" })
    expect(image.data.some((byte) => byte === 0x9f)).toBe(true)
  })

  it("falls back to TypeScript when the module does not load", async () => {
    const { events } = await start(() => new Response("", { status: 404 }))
    tick(30)

    expect(events[0]).toEqual({ type: "ready", wasmSize: null })
    expect(events[1]).toMatchObject({ engine: "typescript" })
  })

  it("changes engines while running", async () => {
    const { runner, events } = await start(module)
    runner.send({ type: "engine", engine: "typescript" })
    tick(30)

    expect(events.at(-1)).toMatchObject({ engine: "typescript" })
  })

  it("draws nothing while paused, and leaves no frame behind", async () => {
    const { runner, context } = await start(module)
    runner.send({ type: "pause" })
    tick(5)
    expect(context.putImageData).not.toHaveBeenCalled()

    runner.send({ type: "resume" })
    runner.send({ type: "resume" })
    expect(frames).toHaveLength(1)

    runner.dispose()
    expect(frames).toHaveLength(0)
  })
})
