import { Color, Scene, WebGLRenderer } from "three"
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

/**
 * The diorama drawn by three.js, and the only door to it: what comes out is the
 * port, with nothing of the library in it. Throws where there is no WebGL2.
 */
export function createScene(
  canvas: HTMLCanvasElement,
  { station, palette, dpr, onLost }: SceneOptions
): ImmersiveScene {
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, dpr))
  scope.listen(canvas, "webglcontextlost", onLost)

  const screen = createScreen(renderer, scope)
  const scene = new Scene()
  const background = new Color()
  scene.background = background

  const diorama = createDiorama(palette.projects.length)
  const world = createWorld(diorama, scope)
  scene.add(world.group)
  const eye = createCamera(canvas, diorama, station, scope)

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
    eye.reshape(clientWidth / clientHeight)
  }
  const resized = new ResizeObserver(fit)
  resized.observe(canvas)
  scope.defer(() => resized.disconnect())

  fit()
  paint(palette)

  const rate = createFrameRate()
  renderer.setAnimationLoop((now) => {
    rate.tick(now)
    eye.tick(now)
    screen.draw(scene, eye.camera)
  })
  scope.defer(() => renderer.setAnimationLoop(null))

  return {
    goTo: eye.goTo,
    setPalette: paint,
    stats: () => ({
      fps: rate.read(),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
    }),
    dispose: scope.dispose,
  }
}
