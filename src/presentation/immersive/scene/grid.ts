import { Color, DoubleSide, Mesh, PlaneGeometry, ShaderMaterial } from "three"
import type { Solid } from "@/domain/immersive/diorama"
import type { Scope } from "./scope"

const VERTEX = `
varying vec2 place;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  place = world.xz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`

/** One pixel wide at any distance, and gone before it turns into noise. */
const FRAGMENT = `
uniform vec3 color;
uniform float strength;
varying vec2 place;
void main() {
  vec2 width = fwidth(place);
  vec2 away = abs(fract(place - 0.5) - 0.5) / width;
  float line = 1.0 - min(min(away.x, away.y), 1.0);
  float crowded = smoothstep(0.5, 0.15, max(width.x, width.y));
  gl_FragColor = vec4(color, line * crowded * strength);
  #include <colorspace_fragment>
}`

/** The lines of the floor, one a unit, drawn by the graphics card. */
export function createGrid({ at, size }: Solid, scope: Scope) {
  const material = scope.own(
    new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { color: { value: new Color() }, strength: { value: 0.2 } },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    })
  )
  const grid = new Mesh(
    scope.own(new PlaneGeometry(size[0], size[2])),
    material
  )
  grid.rotation.x = -Math.PI / 2
  grid.position.set(at[0], 0.006, at[2])
  return grid
}
