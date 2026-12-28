import path from "node:path"
import { expect, type Page, test } from "@playwright/test"
import sharp from "sharp"
import { build, type Rollup } from "vite"
import { MOST_PROJECTS } from "../src/domain/immersive/diorama"
import { QUALITY } from "../src/domain/immersive/quality"
import { STATIONS } from "../src/domain/immersive/stations"
import type { ScenePalette } from "../src/domain/ports/ImmersiveScene"
import type { createScene } from "../src/presentation/immersive/scene/createScene"

/**
 * The scene on its own, in a real browser and on a page with nothing else, so
 * that whatever is left behind can only be the scene's.
 */
declare global {
  interface Window {
    Immersive: { createScene: typeof createScene }
    scene: ReturnType<typeof createScene>
    lost: number
    pointed: (number | null)[]
    chosen: number[]
    /** Things of each kind that were taken and not given back. */
    held: Record<string, number>
    contexts: WebGL2RenderingContext[]
    frames: number
    /** The time frames are told, and the one waiting while it stands still. */
    now: number
    still: boolean
    next: FrameRequestCallback
    visited: WeakRef<HTMLCanvasElement>[]
  }
}

const PALETTE: ScenePalette = {
  mode: "dark",
  bg: "#0b0e14",
  surface: "#0d1017",
  surface2: "#131721",
  surfaceHover: "#1c2433",
  muted: "#939798",
  fg: "#bfbdb6",
  accent: "#ff9f38",
  // As many as the shelf can hold: the most the scene can ever cost.
  projects: Array.from({ length: MOST_PROJECTS }, () => "#59c2ff"),
}
const [boot, projects, , , contact] = STATIONS

/** Longer than the longest way between two stops. */
const ARRIVED = 2000

let code: string

test.beforeAll(async () => {
  const root = path.resolve(import.meta.dirname, "..")
  const output = (await build({
    root,
    configFile: false,
    logLevel: "error",
    resolve: { alias: { "@": path.join(root, "src") } },
    build: {
      write: false,
      copyPublicDir: false,
      lib: {
        entry: "src/presentation/immersive/scene/createScene.ts",
        formats: ["iife"],
        name: "Immersive",
      },
    },
  })) as Rollup.RollupOutput[]
  code = output[0].output[0].code
})

/** Counts what is taken and given back, before anything runs. */
function audit() {
  const held: Record<string, number> = (window.held = {})
  const count = (what: string, by: number) =>
    (held[what] = (held[what] ?? 0) + by)
  window.lost = 0
  window.pointed = []
  window.chosen = []
  window.frames = 0
  window.contexts = []

  const gl = WebGL2RenderingContext.prototype as unknown as Record<
    string,
    (...args: unknown[]) => unknown
  >
  for (const kind of [
    "Buffer",
    "Program",
    "Shader",
    "VertexArray",
    "Framebuffer",
    "Renderbuffer",
    "Texture",
  ]) {
    for (const [verb, by] of [
      ["create", 1],
      ["delete", -1],
    ] as const) {
      const original = gl[verb + kind]
      gl[verb + kind] = function (...args) {
        if (by > 0 || args[0]) count(kind, by)
        return original.apply(this, args)
      }
    }
  }

  const { getContext } = HTMLCanvasElement.prototype
  HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement,
    ...args: Parameters<typeof getContext>
  ) {
    const context = getContext.apply(this, args)
    if (
      context instanceof WebGL2RenderingContext &&
      !window.contexts.includes(context)
    ) {
      window.contexts.push(context)
    }
    return context
  } as typeof getContext

  // The tool that drives this test listens too, but never on the canvas.
  const ofPlaywright = (target: EventTarget, type: string) =>
    !(target instanceof HTMLCanvasElement) &&
    /playwright|^(mouse|pointer|touch|click|auxclick|dblclick|contextmenu)/.test(
      type
    )
  const { addEventListener, removeEventListener } = EventTarget.prototype
  EventTarget.prototype.addEventListener = function (...args) {
    if (!ofPlaywright(this, args[0])) count(`listener ${args[0]}`, 1)
    return addEventListener.apply(this, args)
  }
  EventTarget.prototype.removeEventListener = function (...args) {
    if (!ofPlaywright(this, args[0])) count(`listener ${args[0]}`, -1)
    return removeEventListener.apply(this, args)
  }

  const { observe, disconnect } = ResizeObserver.prototype
  ResizeObserver.prototype.observe = function (...args) {
    count("observer", 1)
    return observe.apply(this, args)
  }
  ResizeObserver.prototype.disconnect = function () {
    count("observer", -1)
    return disconnect.apply(this)
  }

  const { requestAnimationFrame } = window
  window.requestAnimationFrame = (callback) => {
    window.frames++
    if (window.still) {
      window.next = callback
      return 0
    }
    return requestAnimationFrame.call(window, (now) =>
      callback((window.now = now))
    )
  }
}

async function open(page: Page) {
  await page.goto("about:blank")
  await page.evaluate(audit)
  await page.addScriptTag({ content: code })
}

/**
 * Puts a scene on a canvas of its own and lets it draw a little. Without rain,
 * which does not come round: two pictures of the same place are the same.
 */
const enter = (page: Page, particles = 0) =>
  page.evaluate(
    async ([palette, station, particles]) => {
      const canvas = document.createElement("canvas")
      canvas.style.cssText = "display:block;width:320px;height:240px"
      document.body.replaceChildren(canvas)
      window.scene = window.Immersive.createScene(canvas, {
        station,
        palette,
        dpr: 1,
        particles,
        onDrawn: () => {},
        onPoint: (project) => window.pointed.push(project),
        onChoose: (project) => window.chosen.push(project),
        onLost: () => window.lost++,
      })
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    },
    [PALETTE, boot, particles] as const
  )

/** Everything that moves by itself is where it was after this long. */
const ROUND = 12_800

/** From here on time only goes by with `pass`, and always the same way. */
async function hold(page: Page) {
  await page.evaluate(() => {
    window.still = true
    return new Promise((done) => setTimeout(done, 100))
  })
}

const pass = (page: Page, ms: number) =>
  page.evaluate((ms) => {
    for (let gone = 0; gone < ms; gone += 50) window.next((window.now += 50))
  }, ms)

/** What is on the canvas right now, pixel by pixel. */
const picture = async (page: Page) =>
  sharp(await page.locator("canvas").screenshot())
    .removeAlpha()
    .raw()
    .toBuffer()

/** The share of two pictures an eye could tell apart. */
function changed(a: Buffer, b: Buffer) {
  let count = 0
  for (let i = 0; i < a.length; i += 3) {
    const by = [0, 1, 2].map((k) => Math.abs(a[i + k] - b[i + k]))
    if (Math.max(...by) > 12) count++
  }
  return count / (a.length / 3)
}

/**
 * Edges may fall a hair to either side. A tenth is another picture: more than
 * all that moves by itself.
 */
const SAME = 0.002
const OTHER = 0.1

test("draws the diorama in few calls, from where the stop says", async ({
  page,
}) => {
  await open(page)
  await enter(page, QUALITY.A.particles)
  const stats = await page.evaluate(() => window.scene.stats())
  // Lit things, bright things, two for the projects, the grid, the names, the
  // packets, the rain and the sheet they are drawn on. The rest of the sixty
  // calls and ninety thousand triangles is for what is still to come.
  expect(stats.drawCalls).toBe(9)
  expect(stats.triangles).toBeGreaterThan(10_000)
  expect(stats.triangles).toBeLessThan(25_000)

  const first = await picture(page)
  await page.evaluate((station) => window.scene.goTo(station), contact)
  await page.waitForTimeout(ARRIVED)
  const second = await picture(page)
  expect(changed(second, first)).toBeGreaterThan(OTHER)

  await page.evaluate((palette) => window.scene.setPalette(palette), {
    ...PALETTE,
    mode: "light" as const,
    bg: "#e8d5a0",
    surface: "#dfca90",
  })
  await page.waitForTimeout(100)
  expect(changed(await picture(page), second)).toBeGreaterThan(OTHER)
})

test("goes on by itself, and with more rain the more it may spend", async ({
  page,
}) => {
  await open(page)
  /** What moves in a second, with the camera standing still. */
  async function moves(particles: number) {
    await page.evaluate(() => (window.still = false))
    await enter(page, particles)
    await hold(page)
    await pass(page, 3000)
    const before = await picture(page)
    await pass(page, 1000)
    const share = changed(await picture(page), before)
    await page.evaluate(() => window.scene.dispose())
    return share
  }
  const packets = await moves(0)
  const thin = await moves(QUALITY.C.particles)
  const thick = await moves(QUALITY.A.particles)
  expect(packets).toBeGreaterThan(SAME)
  expect(thin).toBeGreaterThan(packets + SAME)
  expect(thick).toBeGreaterThan(thin + SAME)
})

test("the last stop asked for wins, however it got there", async ({ page }) => {
  await open(page)
  await enter(page)
  await hold(page)
  await page.evaluate((station) => window.scene.goTo(station), contact)
  await pass(page, ROUND)
  const straight = await picture(page)

  await page.evaluate((station) => window.scene.goTo(station), projects)
  await pass(page, 500)
  expect(changed(await picture(page), straight)).toBeGreaterThan(OTHER)
  await page.evaluate((station) => window.scene.goTo(station), contact)
  await pass(page, ROUND - 500)
  expect(changed(await picture(page), straight)).toBeLessThan(SAME)
})

test("turns with the hand, and goes back when it lets go", async ({ page }) => {
  await open(page)
  await enter(page)
  await hold(page)
  const { x, y, width, height } = (await page.locator("canvas").boundingBox())!
  const middle = [x + width / 2, y + height / 2] as const
  // In the very middle the mouse asks for nothing.
  await page.mouse.move(...middle)
  await pass(page, ROUND)
  const rest = await picture(page)

  await page.mouse.down()
  // Out of the canvas: the hand is still holding.
  await page.mouse.move(x + width + 100, middle[1], { steps: 5 })
  await pass(page, 600)
  expect(changed(await picture(page), rest)).toBeGreaterThan(OTHER)

  await page.mouse.up()
  await page.mouse.move(...middle)
  await pass(page, ROUND - 600)
  expect(changed(await picture(page), rest)).toBeLessThan(SAME)
})

test("a press on a project says which; a pull or the floor says nothing", async ({
  page,
}) => {
  await open(page)
  await enter(page)
  await page.evaluate((station) => window.scene.goTo(station), projects)
  await page.waitForTimeout(ARRIVED)

  const box = (await page.locator("canvas").boundingBox())!
  const pointed = () => page.evaluate(() => window.pointed.at(-1) ?? null)
  let found: [number, number] | null = null
  for (let y = 0.35; y < 0.8 && !found; y += 0.05) {
    for (let x = 0.1; x < 0.95 && !found; x += 0.05) {
      const at = [box.x + box.width * x, box.y + box.height * y] as const
      await page.mouse.move(...at)
      await page.waitForTimeout(60)
      if ((await pointed()) !== null) found = [...at]
    }
  }
  expect(found).not.toBeNull()
  const chosen = () => page.evaluate(() => window.chosen)

  await page.mouse.down()
  await page.mouse.move(found![0] + 40, found![1])
  await page.mouse.up()
  expect(await chosen()).toEqual([])

  await page.mouse.move(box.x + 4, box.y + box.height - 4)
  await page.waitForTimeout(800)
  expect(await pointed()).toBeNull()
  await page.mouse.down()
  await page.mouse.up()
  expect(await chosen()).toEqual([])

  await page.mouse.move(...found!)
  await expect.poll(pointed).not.toBeNull()
  await page.mouse.down()
  await page.mouse.up()
  expect(await chosen()).toEqual([await pointed()])
})

test("does not leave the smoothing of edges to the canvas", async ({
  page,
}) => {
  await open(page)
  await enter(page)
  // It costs dark frames on some graphics cards, and none this test runs on.
  expect(
    await page.evaluate(
      () => window.contexts[0].getContextAttributes()!.antialias
    )
  ).toBe(false)
})

test("follows the size of its canvas", async ({ page }) => {
  await open(page)
  await enter(page)
  const canvas = page.locator("canvas")
  await expect(canvas).toHaveAttribute("width", "320")
  await canvas.evaluate((element) => (element.style.width = "500px"))
  await expect(canvas).toHaveAttribute("width", "500")
})

test("entering and leaving five times leaves nothing behind", async ({
  page,
}) => {
  await open(page)
  for (let i = 0; i < 5; i++) {
    await enter(page, QUALITY.A.particles)
    const during = await page.evaluate(() => ({ ...window.held }))
    // The audit sees what it has to see, or the zeros below prove nothing.
    expect(during.Buffer).toBeGreaterThan(0)
    expect(during.Program).toBeGreaterThan(0)
    expect(during.observer).toBe(1)
    // Two of letters and its sheet, on top of the blank ones left so far.
    expect(during.Texture).toBe(4 * (i + 1) + 3)
    expect(during["listener webglcontextlost"]).toBeGreaterThan(1)
    expect(during["listener pointermove"]).toBe(1)
    await page.evaluate(() => window.scene.dispose())
  }

  const { held, alive, lost } = await page.evaluate(() => ({
    held: window.held,
    alive: window.contexts.map((gl) => !gl.isContextLost()),
    lost: window.lost,
  }))
  const { Framebuffer, Texture, ...rest } = held
  expect(Object.entries(rest).filter(([, count]) => count !== 0)).toEqual([])
  // What three.js makes for itself it leaves to the context, gone below: three
  // framebuffers and one blank texture of each of the four kinds.
  expect(Framebuffer).toBe(3 * 5)
  expect(Texture).toBe(4 * 5)
  expect(alive).toEqual([false, false, false, false, false])
  // Leaving is not losing: nobody is told.
  expect(lost).toBe(0)

  const before = await page.evaluate(() => window.frames)
  await page.waitForTimeout(200)
  expect(await page.evaluate(() => window.frames)).toBe(before)
})

test("memory does not grow with every visit", async ({ page }) => {
  await open(page)
  const devtools = await page.context().newCDPSession(page)
  async function heap() {
    await devtools.send("HeapProfiler.collectGarbage")
    await devtools.send("HeapProfiler.collectGarbage")
    return (await devtools.send("Runtime.getHeapUsage")).usedSize
  }
  await page.evaluate(() => (window.visited = []))
  async function visit(times: number) {
    for (let i = 0; i < times; i++) {
      await enter(page)
      await page.evaluate(() => {
        window.visited.push(new WeakRef(document.querySelector("canvas")!))
        window.scene.dispose()
        // What this test holds itself would keep them.
        window.contexts = []
        Reflect.deleteProperty(window, "scene")
        document.body.replaceChildren()
      })
    }
  }
  // The browser is still compiling and caching during the first ones.
  await visit(15)
  const before = await heap()
  await visit(10)
  expect((await heap()) - before).toBeLessThan(100_000)
  expect(
    await page.evaluate(
      () => window.visited.filter((canvas) => canvas.deref()).length
    )
  ).toBe(0)
})

test("tells when the device takes the graphics away, and can still leave", async ({
  page,
}) => {
  await open(page)
  await enter(page)
  await page.evaluate(() =>
    window.contexts[0].getExtension("WEBGL_lose_context")!.loseContext()
  )
  await expect.poll(() => page.evaluate(() => window.lost)).toBe(1)
  await page.evaluate(() => {
    window.scene.dispose()
    window.scene.dispose()
  })
  expect(await page.evaluate(() => window.held.observer)).toBe(0)
  expect(await page.evaluate(() => window.lost)).toBe(1)
})

test("refuses to start without WebGL2", async ({ page }) => {
  await open(page)
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await expect(enter(page)).rejects.toThrow(/WebGL/)
})
