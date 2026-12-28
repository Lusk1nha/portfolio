import { Color, PerspectiveCamera, Scene, WebGLRenderer } from "three"
import type {
  ImmersiveScene,
  SceneOptions,
  ScenePalette,
} from "@/domain/ports/ImmersiveScene"
import { createFrameRate } from "./frameRate"
import { eyeOf, FOV } from "./pose"
import { createScope } from "./scope"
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
    antialias: true,
    powerPreference: "high-performance",
  })
  scope.defer(() => {
    renderer.dispose()
    // Browsers keep only a few contexts, and collect them when they please.
    renderer.forceContextLoss()
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, dpr))
  scope.listen(canvas, "webglcontextlost", onLost)

  const scene = new Scene()
  const background = new Color()
  scene.background = background
  const camera = new PerspectiveCamera(FOV, 1, 1, 120)

  const world = createWorld(palette.projects.length, scope)
  scene.add(world.group)

  let current = station
  function aim() {
    camera.position.set(...eyeOf(current, camera.aspect))
    camera.lookAt(...current.look)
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
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    aim()
  }
  const resized = new ResizeObserver(fit)
  resized.observe(canvas)
  scope.defer(() => resized.disconnect())

  fit()
  aim()
  paint(palette)

  const rate = createFrameRate()
  renderer.setAnimationLoop((now) => {
    rate.tick(now)
    renderer.render(scene, camera)
  })
  scope.defer(() => renderer.setAnimationLoop(null))

  return {
    goTo(next) {
      current = next
      aim()
    },
    setPalette: paint,
    stats: () => ({
      fps: rate.read(),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
    }),
    dispose: scope.dispose,
  }
}
