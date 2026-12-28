import {
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshLambertMaterial,
} from "three"
import {
  PACE,
  QUEUE,
  ROUND,
  type Route,
  type Solid,
  type Trail,
} from "@/domain/immersive/diorama"
import type { ScenePalette } from "@/domain/ports/ImmersiveScene"
import type { Scope } from "./scope"
import { addBox, createSurface, type Paint } from "./surface"
import { tonesOf } from "./tones"

/** Seconds, shared by everything that moves by itself. */
export interface Clock {
  value: number
}

/** Side of a packet on the floor. */
const SIDE = 0.2

/** Seconds from one step of the queue to the next; all the rest follows it. */
const STEP = 1.6

/** On dark, the light burns the amber into yellow: it starts out darker. */
const DIMMED = 0.6

/** One packet, for the graphics card to place at any moment. */
export interface Packet {
  /** Four corners of its way; a shorter one stays at its end. */
  readonly way: readonly number[]
  /** Seconds until it does the same again, and which part of them went by. */
  readonly lap: number
  readonly start: number
  /** How far it would get in a lap. Past the end of its way it is not seen. */
  readonly reach: number
  readonly side: number
  readonly height: number
  /** Stops along the way, as a queue does; 0 goes without stopping. */
  readonly stops: number
  readonly paint: Paint
}

const CORNERS = 4

function wayOf({ points }: Trail) {
  if (points.length > CORNERS) throw new RangeError("too many corners")
  return Array.from(
    { length: CORNERS },
    (_, i) => points[Math.min(i, points.length - 1)]
  ).flat()
}

/** Those on the floor, and those in line, that go round and come back. */
export function packetsOf(
  routes: readonly Route[],
  solids: readonly Solid[]
): Packet[] {
  const travelling = routes.flatMap((route) =>
    route.turns.map(
      (turn): Packet => ({
        way: wayOf(route),
        start: -turn / ROUND,
        lap: ROUND * STEP,
        reach: ROUND * PACE,
        side: SIDE,
        height: 0,
        stops: 0,
        paint: { tone: "accent" },
      })
    )
  )

  const { first, step, slots } = QUEUE
  const [x, height, z] = first
  const line: Trail = {
    points: [
      [x - step / 2, z],
      [x + (slots - 0.5) * step, z],
    ],
  }
  const waiting = solids.flatMap(({ slot, size, tone }): Packet[] =>
    slot === undefined
      ? []
      : [
          {
            way: wayOf(line),
            start: (slot + 0.5) / slots,
            lap: slots * STEP,
            reach: slots * step,
            side: size[0],
            height,
            stops: slots,
            paint: { tone },
          },
        ]
  )
  return [...travelling, ...waiting]
}

/**
 * The way as two pairs of corners; `move` is start, lap, height and stops, and
 * `bulk` is side and reach.
 */
const DECLARE = `
uniform float time;
attribute vec4 wayFrom;
attribute vec4 wayTo;
attribute vec4 move;
attribute vec2 bulk;

vec3 place(vec3 corner) {
  float laps = time / move.y;
  if (move.w > 0.0) {
    float at = laps * move.w;
    // Still for most of it, and then on to the next stop.
    laps = (floor(at) + smoothstep(0.72, 1.0, fract(at))) / move.w;
  }
  vec3 lengths = vec3(
    distance(wayFrom.xy, wayFrom.zw),
    distance(wayFrom.zw, wayTo.xy),
    distance(wayTo.xy, wayTo.zw)
  );
  float whole = lengths.x + lengths.y + lengths.z;
  float along = fract(move.x + laps) * bulk.y;
  // It comes out of one thing and goes into the next.
  float size = smoothstep(0.0, 0.22, min(along, whole - along)) * bulk.x;

  vec2 at = wayFrom.xy
    + (wayFrom.zw - wayFrom.xy) * clamp(along / lengths.x, 0.0, 1.0);
  along -= lengths.x;
  if (along > 0.0 && lengths.y > 0.0)
    at = mix(wayFrom.zw, wayTo.xy, min(along / lengths.y, 1.0));
  along -= lengths.y;
  if (along > 0.0 && lengths.z > 0.0)
    at = mix(wayTo.xy, wayTo.zw, min(along / lengths.z, 1.0));
  return corner * size + vec3(at.x, move.z, at.y);
}
`

/**
 * Every packet in one call. Where each one is comes out of the time alone, in
 * the graphics card: nothing is worked out or sent per frame but the clock.
 */
export function createPackets(
  routes: readonly Route[],
  solids: readonly Solid[],
  clock: Clock,
  scope: Scope
) {
  const packets = packetsOf(routes, solids)
  const cube = createSurface()
  addBox(
    cube,
    {
      part: "queue",
      shape: "box",
      at: [0, 0, 0],
      size: [1, 1, 1],
      tone: "panel",
    },
    () => 1
  )

  const geometry = scope.own(new InstancedBufferGeometry())
  geometry.instanceCount = packets.length
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(cube.positions, 3)
  )
  geometry.setAttribute("normal", new Float32BufferAttribute(cube.normals, 3))
  const each = (name: string, size: number, of: (p: Packet) => number[]) => {
    const values = new Float32Array(packets.flatMap(of))
    const attribute = new InstancedBufferAttribute(values, size)
    geometry.setAttribute(name, attribute)
    return attribute
  }
  each("wayFrom", 4, ({ way }) => way.slice(0, 4))
  each("wayTo", 4, ({ way }) => way.slice(4))
  each("move", 4, ({ start, lap, height, stops }) => [
    start,
    lap,
    height,
    stops,
  ])
  each("bulk", 2, ({ side, reach }) => [side, reach])
  const colors = each("color", 3, () => [0, 0, 0])

  // Lit like everything around them; only where they are is their own.
  const material = scope.own(new MeshLambertMaterial({ vertexColors: true }))
  material.onBeforeCompile = (shader) => {
    shader.uniforms.time = clock
    shader.vertexShader =
      DECLARE +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "vec3 transformed = place(position);"
      )
  }

  const mesh = new Mesh(geometry, material)
  // The library knows the cube, not where the packets went.
  mesh.frustumCulled = false

  return {
    mesh,
    paint(palette: ScenePalette) {
      const toneOf = tonesOf(palette, true)
      packets.forEach(({ paint }, i) => {
        const { r, g, b } = toneOf(paint)
        const burns = palette.mode === "dark" && paint.tone === "accent"
        const share = burns ? DIMMED : 1
        colors.setXYZ(i, r * share, g * share, b * share)
      })
      colors.needsUpdate = true
    },
  }
}
