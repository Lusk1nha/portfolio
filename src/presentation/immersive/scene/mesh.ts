import {
  BufferAttribute,
  BufferGeometry,
  type Color,
  type Material,
  Mesh,
} from "three"
import type { ScenePalette } from "@/domain/ports/ImmersiveScene"
import type { Scope } from "./scope"
import type { Paint, Surface } from "./surface"
import { tonesOf } from "./tones"

/** A surface as one draw call, painted corner by corner. */
export function createMesh(
  { positions, normals, paints, shades }: Surface,
  material: Material,
  lit: boolean,
  scope: Scope
) {
  const geometry = scope.own(new BufferGeometry())
  const attribute = (values: number[]) =>
    new BufferAttribute(new Float32Array(values), 3)
  const places = attribute(positions)
  const colors = new BufferAttribute(new Float32Array(positions.length), 3)
  geometry.setAttribute("position", places)
  geometry.setAttribute("normal", attribute(normals))
  geometry.setAttribute("color", colors)

  return {
    mesh: new Mesh(geometry, scope.own(material)),
    places,
    colors,
    paint(palette: ScenePalette) {
      const toneOf = tonesOf(palette, lit)
      paints.forEach((paint: Paint, i) => {
        const { r, g, b }: Color = toneOf(paint)
        const shade = shades[i]
        colors.setXYZ(i, r * shade, g * shade, b * shade)
      })
      colors.needsUpdate = true
    },
  }
}
