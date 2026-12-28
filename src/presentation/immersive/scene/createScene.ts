import { Color, Raycaster, Scene, Vector2, WebGLRenderer } from "three"
import { createDiorama } from "@/domain/immersive/diorama"
import type {
  ImmersiveScene,
  SceneOptions,
  ScenePalette,
} from "@/domain/ports/ImmersiveScene"
import { createCamera } from "./camera"
import { createFrameRate } from "./frameRate"
import { createScope } from "./scope"
import { createScreen } from "./screen"
import { createWorld } from "./world"

/** The most a single frame moves the world, in milliseconds. */
const LONGEST = 100

/**
 * The diorama drawn by three.js, and the only door to it: what comes out is the
 * port, with nothing of the library in it. Throws where there is no WebGL2.
 */
export function createScene(
  canvas: HTMLCanvasElement,
  options: SceneOptions
): ImmersiveScene {
  const { station, palette, onDrawn, onPoint, onChoose, onLost } = options
  const scope = createScope()
  const renderer = new WebGLRenderer({
    canvas,
    // See `createScreen`, which does it instead.
    antialias: false,
    powerPreference: "high-performance",
  })
  scope.defer(() => {
    renderer.dispose()
    // Browsers keep only a few contexts, and collect them when they please.
    renderer.forceContextLoss()
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, options.dpr))
  scope.listen(canvas, "webglcontextlost", onLost)

  const screen = createScreen(renderer, scope)
  const scene = new Scene()
  const background = new Color()
  scene.background = background

  const diorama = createDiorama(palette.projects.length)
  const world = createWorld(diorama, options.particles, scope)
  scene.add(world.group)

  const caster = new Raycaster()
  const place = new Vector2()
  function projectAt(x: number, y: number) {
    caster.setFromCamera(place.set(x, y), eye.camera)
    return world.shelf.hit(caster.ray)
  }
  const eye = createCamera(
    canvas,
    diorama,
    station,
    (x, y) => {
      const project = projectAt(x, y)
      if (project !== null) onChoose(project)
    },
    scope
  )
  let pointed: number | null = null
  function point() {
    const mouse = eye.pointing()
    const next = mouse && projectAt(...mouse)
    if (next === pointed) return
    pointed = next
    onPoint(next)
  }

  function paint(next: ScenePalette) {
    background.set(next.bg)
    world.paint(next)
  }

  function fit() {
    const { clientWidth, clientHeight } = canvas
    // Hidden, it has no size to draw at.
    if (clientWidth === 0 || clientHeight === 0) return
    renderer.setSize(clientWidth, clientHeight, false)
    screen.fit()
    world.rain.fit(canvas.height)
    eye.reshape(clientWidth / clientHeight)
  }
  const resized = new ResizeObserver(fit)
  resized.observe(canvas)
  scope.defer(() => resized.disconnect())

  fit()
  paint(palette)

  const { clock } = world
  const rate = createFrameRate()
  let last: number | null = null
  renderer.setAnimationLoop((now) => {
    // The first one also prepares the graphics card, and says nothing of speed.
    if (last !== null) rate.tick(now)
    eye.tick(now)
    point()
    const passed = last === null ? 0 : now - last
    world.shelf.tick(passed)
    // Back from another tab, everything goes on from where it was.
    clock.value += Math.min(passed, LONGEST) / 1000
    screen.draw(scene, eye.camera)
    if (last === null) onDrawn()
    last = now
  })
  scope.defer(() => renderer.setAnimationLoop(null))

  return {
    goTo: eye.goTo,
    setPalette: paint,
    light: world.shelf.light,
    stats: () => ({
      fps: rate.read(),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
    }),
    dispose: scope.dispose,
  }
}
