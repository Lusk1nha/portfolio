import path from "node:path"
import { expect, type Page, test } from "@playwright/test"
import { build, type Rollup } from "vite"
import { MOST_PROJECTS } from "../src/domain/immersive/diorama"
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
    /** Things of each kind that were taken and not given back. */
    held: Record<string, number>
    contexts: WebGL2RenderingContext[]
    frames: number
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
const [boot, , , , contact] = STATIONS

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

  // The tool that drives this test listens too, for as long as the page lives.
  const ofPlaywright = (type: string) =>
    /playwright|^(mouse|pointer|touch|click|auxclick|dblclick|contextmenu)/.test(
      type
    )
  const { addEventListener, removeEventListener } = EventTarget.prototype
  EventTarget.prototype.addEventListener = function (...args) {
    if (!ofPlaywright(args[0])) count(`listener ${args[0]}`, 1)
    return addEventListener.apply(this, args)
  }
  EventTarget.prototype.removeEventListener = function (...args) {
    if (!ofPlaywright(args[0])) count(`listener ${args[0]}`, -1)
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
    return requestAnimationFrame.call(window, callback)
  }
}

async function open(page: Page) {
  await page.goto("about:blank")
  await page.evaluate(audit)
  await page.addScriptTag({ content: code })
}

/** Puts a scene on a canvas of its own and lets it draw a little. */
const enter = (page: Page) =>
  page.evaluate(
    async ([palette, station]) => {
      const canvas = document.createElement("canvas")
      canvas.style.cssText = "display:block;width:320px;height:240px"
      document.body.replaceChildren(canvas)
      window.scene = window.Immersive.createScene(canvas, {
        station,
        palette,
        dpr: 1,
        onLost: () => window.lost++,
      })
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    },
    [PALETTE, boot] as const
  )

test("draws the diorama in few calls, from where the stop says", async ({
  page,
}) => {
  await open(page)
  await enter(page)
  const stats = await page.evaluate(() => window.scene.stats())
  // Lit things, bright things, the grid and the names. The rest of the sixty
  // calls and ninety thousand triangles is for what is still to come.
  expect(stats.drawCalls).toBe(4)
  expect(stats.triangles).toBeGreaterThan(10_000)
  expect(stats.triangles).toBeLessThan(25_000)

  const picture = () => page.locator("canvas").screenshot()
  const first = await picture()
  await page.evaluate((station) => window.scene.goTo(station), contact)
  await page.waitForTimeout(100)
  const second = await picture()
  expect(second.equals(first)).toBe(false)

  await page.evaluate((palette) => window.scene.setPalette(palette), {
    ...PALETTE,
    mode: "light" as const,
    bg: "#e8d5a0",
    surface: "#dfca90",
  })
  await page.waitForTimeout(100)
  expect((await picture()).equals(second)).toBe(false)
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
    await enter(page)
    const during = await page.evaluate(() => ({ ...window.held }))
    // The audit sees what it has to see, or the zeros below prove nothing.
    expect(during.Buffer).toBeGreaterThan(0)
    expect(during.Program).toBeGreaterThan(0)
    expect(during.observer).toBe(1)
    // Its own sheet of letters, on top of the blank ones left so far.
    expect(during.Texture).toBe(4 * (i + 1) + 1)
    expect(during["listener webglcontextlost"]).toBeGreaterThan(1)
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
