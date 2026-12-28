import fs from "node:fs"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { MAX_STARS } from "@/domain/lab/galaxy"
import type { SimulationEvent, StartOptions } from "./protocol"
import { createRunner } from "./runner"

let frames: FrameRequestCallback[] = []
let clock = 0

const options: StartOptions = {
  bounds: { width: 200, height: 128 },
  count: 4096,
  engine: "wasm",
  wasmUrl: "/gravity.wasm",
  travel: true,
}

const fakeSky = () => ({ resize: vi.fn(), load: vi.fn(), draw: vi.fn() })

const tick = (times: number, milliseconds = 100) => {
  for (let i = 0; i < times; i++) {
    clock += milliseconds
    frames.shift()?.(clock)
  }
}

async function start(overrides: Partial<StartOptions> = {}) {
  const events: SimulationEvent[] = []
  const sky = fakeSky()
  const runner = await createRunner(
    sky,
    { ...options, ...overrides },
    (event) => events.push(event)
  )
  return { runner, events, sky }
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
    const { events, sky } = await start()

    expect(events).toEqual([
      { type: "ready", count: 4096, wasmSize: moduleBytes.length },
    ])
    expect(sky.draw).toHaveBeenCalledTimes(1)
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
    runner.send({ type: "reset", count: 8192 })
    tick(5)

    expect(events.at(-1)).toMatchObject({ steps: 5 })
  })

  it("sizes itself when no count is given", async () => {
    // A clock that does not move: the fastest machine there is.
    const { events } = await start({ count: null })

    expect(events[0]).toMatchObject({ count: MAX_STARS })
  })

  it("keeps the pace of the universe on a faster screen", async () => {
    const { runner, events } = await start()
    runner.send({ type: "resume" })
    // 120 frames per second, for just over half a second.
    tick(65, 1000 / 120)

    const { steps } = events.at(-1) as { steps: number }
    expect(steps).toBeGreaterThan(25)
    expect(steps).toBeLessThan(35)
  })

  it("draws the picture again at its new size while paused", async () => {
    const { runner, sky } = await start()
    runner.send({ type: "resize", bounds: { width: 400, height: 300 } })

    expect(sky.resize).toHaveBeenLastCalledWith(400, 300)
    expect(sky.draw).toHaveBeenCalledTimes(2)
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
