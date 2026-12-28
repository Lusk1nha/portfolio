import {
  BufferAttribute,
  BufferGeometry,
  Camera,
  Mesh,
  type Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three"
import type { Scope } from "./scope"

/** Samples a pixel, for edges without steps. */
const SAMPLES = 4

const VERTEX = `
varying vec2 place;
void main() {
  place = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position, 1.0);
}`

const FRAGMENT = `
uniform sampler2D picture;
varying vec2 place;
void main() {
  gl_FragColor = texture2D(picture, place);
  #include <colorspace_fragment>
}`

/**
 * Draws the scene on a sheet of its own, and then the sheet on the canvas. The
 * canvas could smooth its own edges, but then on some machines (NVIDIA on Linux
 * is one) a frame now and then loses all that was drawn first and goes dark.
 */
export function createScreen(renderer: WebGLRenderer, scope: Scope) {
  const sheet = scope.own(
    new WebGLRenderTarget(1, 1, {
      samples: SAMPLES,
      colorSpace: SRGBColorSpace,
    })
  )
  // One triangle, large enough to cover it all.
  const cover = scope.own(new BufferGeometry())
  cover.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
  )
  const print = scope.own(
    new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { picture: { value: sheet.texture } },
      depthTest: false,
      depthWrite: false,
    })
  )
  const page = new Mesh(cover, print)
  page.frustumCulled = false
  const front = new Camera()
  const size = new Vector2()
  // Both passes are one frame, and are counted as one.
  renderer.info.autoReset = false

  return {
    /** After every change of size of the renderer. */
    fit() {
      renderer.getDrawingBufferSize(size)
      sheet.setSize(size.x, size.y)
    },
    draw(scene: Scene, camera: Camera) {
      renderer.info.reset()
      renderer.setRenderTarget(sheet)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(page, front)
    },
  }
}
