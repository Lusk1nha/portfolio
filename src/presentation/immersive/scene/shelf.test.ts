import { type BufferAttribute, type Mesh, Ray, Vector3 } from "three"
import { describe, expect, it } from "vitest"
import { createDiorama, MOST_PROJECTS } from "@/domain/immersive/diorama"
import type { ScenePalette } from "@/domain/ports/ImmersiveScene"
import { createScope } from "./scope"
import { createShelf } from "./shelf"

const PALETTE: ScenePalette = {
  mode: "dark",
  bg: "#0b0e14",
  surface: "#0d1017",
  surface2: "#131721",
  surfaceHover: "#1c2433",
  muted: "#939798",
  fg: "#bfbdb6",
  accent: "#ff9f38",
  projects: Array.from({ length: MOST_PROJECTS }, () => "#59c2ff"),
}

function build(count = 7) {
  const solids = createDiorama(count).solids.filter(
    ({ part }) => part === "projects"
  )
  const shelf = createShelf(solids, createScope())
  shelf.paint(PALETTE)
  const settle = () => {
    for (let i = 0; i < 120; i++) shelf.tick(1000 / 60)
  }
  const valuesOf = (mesh: Mesh, name: string) =>
    Array.from((mesh.geometry.getAttribute(name) as BufferAttribute).array)
  const look = () =>
    shelf.meshes.flatMap((mesh) => [
      ...valuesOf(mesh, "position"),
      ...valuesOf(mesh, "color"),
    ])
  const top = () => {
    const { array } = shelf.meshes[0].geometry.getAttribute("position")
    return Math.max(...Array.from(array).filter((_, i) => i % 3 === 1))
  }
  return { shelf, settle, look, top, bodies: solids.filter((s) => s.marks) }
}

describe("the shelf of projects", () => {
  it.each([1, 7, MOST_PROJECTS])("finds each of %i by a ray", (count) => {
    const { shelf, bodies } = build(count)
    expect(bodies).toHaveLength(count)
    bodies.forEach(({ at: [x, y, z] }, i) => {
      const above = new Ray(new Vector3(x, 20, z), new Vector3(0, -1, 0))
      expect(shelf.hit(above)).toBe(i)
      expect(y).toBeGreaterThan(0)
    })
    const away = new Ray(new Vector3(0, 20, 0), new Vector3(0, -1, 0))
    expect(shelf.hit(away)).toBeNull()
  })

  it("takes the nearest of two in a row", () => {
    const { shelf, bodies } = build()
    const [a, b] = [bodies[2], bodies[3]].map(
      ({ at: [x, , z] }) => new Vector3(x, 0.8, z)
    )
    const direction = b.clone().sub(a).normalize()
    const from = a.clone().addScaledVector(direction, -0.8)
    expect(shelf.hit(new Ray(from, direction))).toBe(2)
  })

  it("raises what is looked at, more what is open, and puts it back", () => {
    const { shelf, settle, look, top } = build()
    const [rest, height] = [look(), top()]
    settle()
    expect(look()).toEqual(rest)

    shelf.light(3, null)
    settle()
    const looked = top()
    expect(looked).toBeGreaterThan(height)

    shelf.light(null, 3)
    settle()
    expect(top()).toBeGreaterThan(looked)

    shelf.light(null, null)
    settle()
    expect(look()).toEqual(rest)
  })

  it("does nothing while nothing changes", () => {
    const { shelf, settle } = build()
    shelf.light(1, 2)
    settle()
    const versions = () =>
      shelf.meshes.map(
        (mesh) =>
          (mesh.geometry.getAttribute("position") as BufferAttribute).version
      )
    const before = versions()
    settle()
    expect(versions()).toEqual(before)
  })
})
