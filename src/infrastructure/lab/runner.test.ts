import fs from "node:fs"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { SimulationEvent, StartOptions } from "./protocol"
import { createRunner } from "./runner"

let frames: FrameRequestCallback[] = []
let clock = 0

const options: StartOptions = {
  bounds: { width: 200, height: 128 },
  count: 1024,
  engine: "wasm",
  wasmUrl: "/gravity.wasm",
}

function fakeCanvas() {
  const image = { data: new Uint8ClampedArray(200 * 128 * 4) }
  const context = { createImageData: () => image, putImageData: vi.fn() }
  return {
    canvas: { getContext: () => context } as unknown as HTMLCanvasElement,
    image,
    context,
  }
}

const tick = (times: number, milliseconds = 100) => {
  for (let i = 0; i < times; i++) {
    clock += milliseconds
    frames.shift()?.(clock)
  }
}

async function start(overrides: Partial<StartOptions> = {}) {
  const events: SimulationEvent[] = []
  const { canvas, context, image } = fakeCanvas()
  const runner = await createRunner(
    canvas,
    { ...options, ...overrides },
    (event) => events.push(event)
  )
  return { runner, events, context, image }
}

const moduleBytes = fs.readFileSync("src/infrastructure/lab/gravity.wasm")

beforeEach(() => {
  frames = []
  vi.stubGlobal("fetch", async () => new Response(new Uint8Array(moduleBytes)))
  vi.spyOn(performance, "now").mockImplementation(() => clock)
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) =>
    frames.push(run)
  )
  vi.stubGlobal("cancelAnimationFrame", () => (frames = []))
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("simulation runner", () => {
  it("draws the first instant and waits to be told to run", async () => {
    const { events, image } = await start()

    expect(events).toEqual([
      { type: "ready", count: 1024, wasmSize: moduleBytes.length },
    ])
    expect(image.data.some((byte) => byte > 0)).toBe(true)
    expect(frames).toHaveLength(0)
  })

  it("reports frames per second and how far it has got", async () => {
    const { runner, events } = await start()
    runner.send({ type: "resume" })
    tick(5)

    expect(events[1]).toMatchObject({ type: "stats", fps: 10, steps: 5 })
  })

  it("starts over on reset", async () => {
    const { runner, events } = await start({ engine: "typescript" })
    runner.send({ type: "resume" })
    tick(5)
    runner.send({ type: "reset", count: 2048 })
    tick(5)

    expect(events.at(-1)).toMatchObject({ steps: 5 })
  })

  it("sizes itself when no count is given", async () => {
    // A clock that does not move: the fastest machine there is.
    const { events } = await start({ count: null })

    expect(events[0]).toMatchObject({ count: 8192 })
  })

  it("fails when the module does not load", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 404 }))

    await expect(start()).rejects.toThrow()
  })

  it("leaves no frame behind", async () => {
    const { runner } = await start()
    runner.send({ type: "resume" })
    runner.send({ type: "resume" })
    expect(frames).toHaveLength(1)

    runner.dispose()
    expect(frames).toHaveLength(0)
  })
})
