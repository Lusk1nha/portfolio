import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PointLight,
} from "three"
import type { Diorama, Point } from "@/domain/immersive/diorama"
import type { ScenePalette } from "@/domain/ports/ImmersiveScene"
import { createGrid } from "./grid"
import type { Scope } from "./scope"
import { footShade, glowShade, groundShade } from "./shade"
import { createSigns } from "./signs"
import {
  addBox,
  addCylinder,
  addMark,
  addTrail,
  createSurface,
  type Surface,
} from "./surface"
import { tonesOf } from "./tones"

/** Side of the floor's squares: fine enough to hold a soft shadow. */
const TILE = 0.25

function toMesh(
  surface: Surface,
  material: Material,
  lit: boolean,
  scope: Scope
) {
  const { positions, normals, paints, shades } = surface
  const geometry = scope.own(new BufferGeometry())
  const attribute = (values: number[]) =>
    new BufferAttribute(new Float32Array(values), 3)
  geometry.setAttribute("position", attribute(positions))
  geometry.setAttribute("normal", attribute(normals))
  const colors = new BufferAttribute(new Float32Array(positions.length), 3)
  geometry.setAttribute("color", colors)

  return {
    mesh: new Mesh(geometry, scope.own(material)),
    paint(palette: ScenePalette) {
      const toneOf = tonesOf(palette, lit)
      const color = new Color()
      paints.forEach((paint, i) => {
        color.copy(toneOf(paint)).multiplyScalar(shades[i])
        colors.setXYZ(i, color.r, color.g, color.b)
      })
      colors.needsUpdate = true
    },
  }
}

/**
 * The whole diorama out of its table, in a handful of draw calls: what takes
 * the light, what is its own light, the grid and the names on the floor.
 */
export function createWorld({ solids, trails, signs }: Diorama, scope: Scope) {
  const [floor, ...parts] = solids

  const lit = createSurface()
  const [left, back] = [
    floor.at[0] - floor.size[0] / 2,
    floor.at[2] - floor.size[2] / 2,
  ]
  // Only its sides: the top is laid in tiles, right above it.
  addBox(
    lit,
    { ...floor, size: [floor.size[0], 0.39, floor.size[2]] },
    () => 0.8
  )
  const ground = groundShade(solids)
  for (let x = 0; x < floor.size[0]; x += TILE) {
    for (let z = 0; z < floor.size[2]; z += TILE) {
      const at = (dx: number, dz: number): Point => [
        left + x + dx,
        0,
        back + z + dz,
      ]
      lit.face(
        [at(0, 0), at(TILE, 0), at(TILE, TILE), at(0, TILE)],
        [0, 1, 0],
        { tone: "floor" },
        ground
      )
    }
  }

  const bright = createSurface()
  for (const { points } of trails) addTrail(bright, points)
  for (const solid of parts) {
    const add = solid.shape === "box" ? addBox : addCylinder
    // What is all amber is a light, not something lit.
    if (solid.tone === "accent") add(bright, solid, glowShade)
    else add(lit, solid, footShade(solid))
    for (const mark of solid.marks ?? []) addMark(bright, solid, mark)
  }

  const surfaces = [
    toMesh(lit, new MeshLambertMaterial({ vertexColors: true }), true, scope),
    toMesh(bright, new MeshBasicMaterial({ vertexColors: true }), false, scope),
  ]
  const grid = createGrid(floor, scope)
  const names = createSigns(signs, scope)

  // From the left, the front and above: a top, a front and a side that differ.
  const sky = new HemisphereLight()
  const sun = new DirectionalLight()
  sun.position.set(-4, 10, 7)
  // What the terminal's screen gives to the floor in front of it.
  const screen = new PointLight(0xffffff, 1, 11, 1.6)
  screen.position.set(0, 2, 2.4)

  const group = new Group()
  group.add(...surfaces.map(({ mesh }) => mesh), grid, names, sky, sun, screen)

  return {
    group,
    paint(palette: ScenePalette) {
      for (const surface of surfaces) surface.paint(palette)
      grid.material.uniforms.color.value.set(palette.fg)
      names.material.color.set(palette.muted)

      const dark = palette.mode === "dark"
      // A little light shows on dark; it takes more ink to show on paper.
      grid.material.uniforms.strength.value = dark ? 0.07 : 0.32
      sky.groundColor.set(palette.bg)
      sky.intensity = dark ? 2.4 : 2.1
      sun.intensity = dark ? 3.4 : 1.6
      screen.color.set(palette.accent)
      // On paper the accent is ink, and ink does not shine.
      screen.intensity = dark ? 26 : 0
    },
  }
}
