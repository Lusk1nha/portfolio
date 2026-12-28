import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { SimulationEvent, StartOptions } from "./protocol"
import { createRunner } from "./runner"
import type { World } from "./world"

let frames: FrameRequestCallback[] = []
let clock = 0

const options: StartOptions = {
  experiment: "galaxies",
  bounds: { width: 200, height: 128 },
  size: 4096,
  engine: "wasm",
  travel: true,
}

const fakeWorld = () => ({
  still: 7,
  calibrate: vi.fn(() => 8192),
  size: () => 4000,
  reset: vi.fn(),
  step: vi.fn(),
  draw: vi.fn(),
  resize: vi.fn<World["resize"]>(),
  launch: vi.fn(),
  turn: vi.fn(),
  dive: vi.fn(),
})

const tick = (times: number, milliseconds = 100) => {
  for (let i = 0; i < times; i++) {
    clock += milliseconds
    frames.shift()?.(clock)
  }
}

function start(overrides: Partial<StartOptions> = {}) {
  const events: SimulationEvent[] = []
  const world = fakeWorld()
  const runner = createRunner(
    world,
    { ...options, ...overrides },
    680,
    (event) => events.push(event)
  )
  return { runner, events, world }
}

beforeEach(() => {
  frames = []
  clock = 0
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
  it("draws the first instant and waits to be told to run", () => {
    const { events, world } = start()

    expect(events).toEqual([{ type: "ready", size: 4096, wasmSize: 680 }])
    expect(world.reset).toHaveBeenCalledWith(4096)
    expect(world.draw).toHaveBeenCalledTimes(1)
    expect(frames).toHaveLength(0)
  })

  it("reports frames per second and how far it has got", () => {
    const { runner, events } = start()
    runner.send({ type: "resume" })
    tick(5)

    expect(events.find(({ type }) => type === "stats")).toMatchObject({
      fps: 10,
      steps: 5,
      // The real one, not the one that was asked for.
      size: 4000,
    })
  })

  it("starts over on reset", () => {
    const { runner, events, world } = start({ engine: "typescript" })
    runner.send({ type: "resume" })
    tick(5)
    runner.send({ type: "reset", size: 8192 })
    tick(5)

    expect(world.reset).toHaveBeenLastCalledWith(8192)
    expect(events.at(-1)).toMatchObject({ steps: 5 })
  })

  it("says once that there is a picture, a frame after drawing it", () => {
    const { runner, events } = start()
    const said = () => events.filter(({ type }) => type === "pictured").length
    runner.send({ type: "resume" })
    tick(1)
    expect(said()).toBe(0)
    tick(4)
    expect(said()).toBe(1)
  })

  it("asks the world for a size when none is given", () => {
    const { events } = start({ size: null })

    expect(events[0]).toMatchObject({ size: 8192 })
  })

  it("warms the engine up even when the size is given", () => {
    const { world } = start({ size: 4096 })

    expect(world.calibrate).toHaveBeenCalledTimes(1)
    expect(world.reset).toHaveBeenLastCalledWith(4096)
  })

  it("tells the world how much real time went by, however slow it is", () => {
    const { runner, world } = start({ travel: false })
    runner.send({ type: "resume" })
    tick(1, 500)

    expect(world.step).toHaveBeenLastCalledWith(world.still, 0.5)
  })

  it("answers a turn once the picture that shows it is on the screen", () => {
    const { runner, events, world } = start()
    const answers = () => events.filter(({ type }) => type === "turned")
    runner.send({ type: "resume" })
    tick(2)
    runner.send({ type: "turn", x: 0.25, y: 0 })
    runner.send({ type: "turn", x: 0.25, y: 0.5 })
    expect(answers()).toEqual([])

    world.draw.mockClear()
    tick(1)
    expect(world.draw).toHaveBeenCalledTimes(1)
    expect(answers()).toEqual([])
    tick(1)
    expect(answers()).toEqual([{ type: "turned", x: 0.5, y: 0.5 }])
    tick(3)
    expect(answers()).toHaveLength(1)
  })

  it("moves the camera with real time, not with steps", () => {
    const { runner, world } = start()
    runner.send({ type: "resume" })
    tick(10, 250)

    expect(world.step).toHaveBeenCalledTimes(10)
    expect(world.draw).toHaveBeenLastCalledWith(2.5)
  })

  it("holds one shot when the camera may not travel", () => {
    const { runner, world } = start({ travel: false })
    runner.send({ type: "resume" })
    tick(10)

    expect(world.draw).toHaveBeenLastCalledWith(world.still)
  })

  it("keeps the pace of the simulation on a faster screen", () => {
    const { runner, world } = start()
    runner.send({ type: "resume" })
    // 120 frames per second, for just over half a second.
    tick(65, 1000 / 120)

    expect(world.step.mock.calls.length).toBeGreaterThan(25)
    expect(world.step.mock.calls.length).toBeLessThan(35)
  })

  it("draws the picture again at its new size while paused", () => {
    const { runner, world } = start()
    const bounds = { width: 400, height: 300 }
    runner.send({ type: "resize", bounds })

    expect(world.resize).toHaveBeenLastCalledWith(bounds)
    expect(world.draw).toHaveBeenCalledTimes(2)
  })

  it("leaves no frame behind", () => {
    const { runner } = start()
    runner.send({ type: "resume" })
    runner.send({ type: "resume" })
    expect(frames).toHaveLength(1)

    runner.dispose()
    expect(frames).toHaveLength(0)
  })

  it("passes on what the visitor does, at the time of the camera", () => {
    const { runner, world } = start()
    runner.send({ type: "resume" })
    tick(4, 250)
    const from = { x: 0.1, y: 0.2 }
    runner.send({ type: "launch", from, to: from, power: 0.5 })
    runner.send({ type: "dive" })

    expect(world.launch).toHaveBeenCalledWith(
      expect.objectContaining({ from, power: 0.5 }),
      1
    )
    expect(world.dive).toHaveBeenCalledWith(1)
  })

  it("shows the view turning even while paused", () => {
    const { runner, world } = start()
    runner.send({ type: "turn", x: 0.1, y: 0 })

    expect(world.turn).toHaveBeenCalled()
    expect(world.draw).toHaveBeenCalledTimes(2)
  })

  it("draws a coarser picture where drawing is what takes long", () => {
    const { runner, world } = start()
    runner.send({ type: "resume" })
    tick(12)

    const { width } = world.resize.mock.lastCall![0]
    expect(width).toBeLessThan(options.bounds.width)
    // And stops there: a picture has to remain.
    tick(200)
    expect(world.resize.mock.lastCall![0].width).toBeGreaterThanOrEqual(70)
  })

  it("keeps the picture sharp where the sums are what takes long", () => {
    const { runner, world } = start()
    world.step.mockImplementation(() => void (clock += 90))
    runner.send({ type: "resume" })
    tick(30, 10)

    expect(world.resize).toHaveBeenCalledTimes(1)
  })
})
