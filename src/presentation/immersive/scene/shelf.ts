import {
  Box3,
  Color,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Ray,
  Vector3,
} from "three"
import type { Solid } from "@/domain/immersive/diorama"
import type { ScenePalette } from "@/domain/ports/ImmersiveScene"
import { createMesh } from "./mesh"
import type { Scope } from "./scope"
import { footShade } from "./shade"
import { addBox, addMark, createSurface } from "./surface"

/** How far a cartridge leaves its base: looked at, and picked. */
const RAISED = 0.14
const PICKED = 0.42

/** How much of its project's colour its body takes when looked at. */
const TINT = 0.34

/** How soon it gets there, in milliseconds. It never goes past and back. */
const LAG = 90

/** Closer than this it is there. */
const NEAR = 0.002

/** Air around a cartridge that still counts as it, for hands that miss. */
const AIR = 0.12

interface Cartridge {
  readonly box: Box3
  /** Corners of its base and its body, and of what is drawn on the body. */
  readonly base: readonly [from: number, to: number]
  readonly body: readonly [from: number, to: number]
  readonly marks: readonly [from: number, to: number]
  /** From 0 to 1: how much it is looked at, and how much it is picked. */
  heat: number
  pick: number
}

/**
 * The projects: the only things that answer to a hand. They are few, so their
 * corners are moved here, and all of them are still drawn in two calls.
 */
export function createShelf(solids: readonly Solid[], scope: Scope) {
  const lit = createSurface()
  const bright = createSurface()
  const cartridges: Cartridge[] = []

  let base: [number, number] = [0, 0]
  for (const solid of solids) {
    const from = lit.paints.length
    addBox(lit, solid, footShade(solid))
    if (solid.project === undefined) {
      base = [from, lit.paints.length]
      continue
    }
    const first = bright.paints.length
    for (const mark of solid.marks ?? []) addMark(bright, solid, mark)
    const [x, y, z] = solid.at
    const [w, h, d] = solid.size
    cartridges.push({
      box: new Box3(
        new Vector3(x - w / 2, 0, z - d / 2),
        new Vector3(x + w / 2, y + h + RAISED, z + d / 2)
      ).expandByScalar(AIR),
      base,
      body: [from, lit.paints.length],
      marks: [first, bright.paints.length],
      heat: 0,
      pick: 0,
    })
  }

  const bodies = createMesh(
    lit,
    new MeshLambertMaterial({ vertexColors: true }),
    true,
    scope
  )
  const fronts = createMesh(
    bright,
    new MeshBasicMaterial({ vertexColors: true }),
    false,
    scope
  )

  let pointed: number | null = null
  let chosen: number | null = null
  /** The resting colours, to start every change from. */
  let resting = new Float32Array()
  let projects: Color[] = []
  let accent = new Color()

  function raise(
    { places }: typeof bodies,
    positions: readonly number[],
    [from, to]: Cartridge["body"],
    by: number
  ) {
    for (let i = from; i < to; i++) places.setY(i, positions[i * 3 + 1] + by)
    places.needsUpdate = true
  }

  function tint([from, to]: Cartridge["body"], towards: Color, share: number) {
    const { r, g, b } = towards
    for (let i = from; i < to; i++) {
      const [at, shade] = [i * 3, lit.shades[i]]
      bodies.colors.setXYZ(
        i,
        resting[at] + (r * shade - resting[at]) * share,
        resting[at + 1] + (g * shade - resting[at + 1]) * share,
        resting[at + 2] + (b * shade - resting[at + 2]) * share
      )
    }
    bodies.colors.needsUpdate = true
  }

  function show(cartridge: Cartridge, i: number) {
    const { base, body, marks, heat, pick } = cartridge
    const by = Math.max(heat * RAISED, pick * PICKED)
    raise(bodies, lit.positions, body, by)
    raise(fronts, bright.positions, marks, by)
    tint(body, projects[i], Math.max(heat, pick) * TINT)
    // The one amber says which one is open, as the outline of the drawing does.
    tint(base, accent, pick)
  }

  const point = new Vector3()

  return {
    meshes: [bodies.mesh, fronts.mesh],
    paint(palette: ScenePalette) {
      bodies.paint(palette)
      fronts.paint(palette)
      resting = Float32Array.from(bodies.colors.array)
      projects = palette.projects.map((color) => new Color(color))
      accent = new Color(palette.accent)
      cartridges.forEach(show)
    },
    light(nextPointed: number | null, nextChosen: number | null) {
      pointed = nextPointed
      chosen = nextChosen
    },
    tick(passed: number) {
      const share = 1 - Math.exp(-passed / LAG)
      const towards = (value: number, on: boolean) => {
        const end = on ? 1 : 0
        const next = value + (end - value) * share
        return Math.abs(end - next) < NEAR ? end : next
      }
      cartridges.forEach((cartridge, i) => {
        const { heat, pick } = cartridge
        cartridge.heat = towards(heat, i === pointed)
        cartridge.pick = towards(pick, i === chosen)
        if (cartridge.heat !== heat || cartridge.pick !== pick) {
          show(cartridge, i)
        }
      })
    },
    /** The project a ray meets first. */
    hit(ray: Ray): number | null {
      let nearest = Infinity
      let found: number | null = null
      cartridges.forEach(({ box }, i) => {
        if (!ray.intersectBox(box, point)) return
        const away = point.distanceToSquared(ray.origin)
        if (away < nearest) [nearest, found] = [away, i]
      })
      return found
    },
  }
}
