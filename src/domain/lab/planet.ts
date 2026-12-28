import type { Vector } from "./camera"
import { WIDEST } from "./constants/planet"

/** The map wraps around the equator and is twice as wide as it is tall. */
const MAX_HEIGHT = WIDEST / 2
const MIN_HEIGHT = 128

export interface Planet {
  readonly width: number
  readonly height: number
  /** Metres are not the unit: one is the width of a cell. Sea level is zero. */
  readonly terrain: Float32Array
  /** Depth of water over the terrain. */
  readonly water: Float32Array
  /** Water gained in each step; the sea loses what the land receives. */
  readonly rain: Float32Array
}

/** The closest map to a number of cells. */
export function mapFor(cells: number) {
  const height = Math.round(Math.sqrt(cells / 2) / 32) * 32
  const clamped = Math.min(Math.max(height, MIN_HEIGHT), MAX_HEIGHT)
  return { width: clamped * 2, height: clamped }
}

export function calibratedCells(sample: number, sampleMs: number, target = 9) {
  const { width, height } = mapFor((sample * target) / Math.max(sampleMs, 0.01))
  return width * height
}

/** How tall the relief is, in cells, so slopes look alike on every map. */
export const reliefOf = (width: number) => (46 * width) / 1024

function lattice(x: number, y: number, z: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263)
  h = Math.imul(h ^ Math.imul(z, 1440662683), 1274126177)
  h = Math.imul(h ^ (h >>> 15), 2246822519)
  return ((h ^ (h >>> 13)) >>> 0) / 2147483648 - 1
}

/** Smooth noise from -1 to 1, the same for everyone. */
function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  const u = fade(x - xi)
  const v = fade(y - yi)
  const w = fade(z - zi)
  const mix = (a: number, b: number, t: number) => a + (b - a) * t
  const edge = (dy: number, dz: number) =>
    mix(lattice(xi, yi + dy, zi + dz), lattice(xi + 1, yi + dy, zi + dz), u)
  return mix(mix(edge(0, 0), edge(1, 0), v), mix(edge(0, 1), edge(1, 1), v), w)
}

function layered([x, y, z]: Vector, scale: number, layers: number) {
  let sum = 0
  let gain = 0.5
  for (let i = 0; i < layers; i++) {
    sum += noise(x * scale + i * 17, y * scale, z * scale) * gain
    scale *= 2.03
    gain *= 0.5
  }
  return sum
}

/** Creased noise, from 0 to 1: the crests of mountain chains. */
function ridged([x, y, z]: Vector, scale: number, layers: number) {
  let sum = 0
  let gain = 0.55
  let carry = 1
  for (let i = 0; i < layers; i++) {
    const crest =
      (1 - Math.abs(noise(x * scale + 41, y * scale, z * scale))) ** 3
    sum += crest * gain * carry
    carry = crest
    scale *= 2.1
    gain *= 0.52
  }
  return sum
}

/** Direction from the centre of the planet to a place on the map. */
export function directionOf(
  column: number,
  row: number,
  { width, height }: Pick<Planet, "width" | "height">
): Vector {
  const turn = ((column + 0.5) / width) * Math.PI * 2
  const lift = Math.PI / 2 - ((row + 0.5) / height) * Math.PI
  return [
    Math.cos(turn) * Math.cos(lift),
    Math.sin(turn) * Math.cos(lift),
    Math.sin(lift),
  ]
}

export function seedPlanet(cells: number): Planet {
  const { width, height } = mapFor(cells)
  const terrain = new Float32Array(width * height)
  const water = new Float32Array(width * height)
  const rain = new Float32Array(width * height)
  const relief = reliefOf(width)

  let fallen = 0
  let sea = 0
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const i = row * width + column
      const at = directionOf(column, row, { width, height })
      const bend = layered(at, 2.1, 4) * 0.32
      const bent: Vector = [at[0] + bend, at[1] - bend, at[2] + bend * 0.6]
      const land = layered(bent, 1.25, 6) * 1.5 - 0.02
      if (land < 0) {
        terrain[i] = land * 0.75 * relief
        water[i] = -terrain[i]
        sea++
        continue
      }
      // Mountains rise inland, along belts; the coast stays low.
      const inland = Math.min(land * 3.2, 1)
      const belt = Math.min(Math.max(layered(at, 1.7, 3) * 2.6 + 0.45, 0), 1)
      const mountains = ridged(bent, 2.6, 6) * inland * belt
      const rough = layered(at, 24, 4) * 0.05 * Math.min(inland * 3, 1)
      // Roughness digs no wells below the level of the sea.
      const high = Math.max(land * 0.55 + mountains * 0.9 + rough, 0)
      terrain[i] = high * relief

      // Mountains catch the clouds. Near the poles water falls as snow.
      const thaw = Math.min(Math.max((0.88 - Math.abs(at[2])) * 6, 0), 1)
      if (thaw === 0) continue
      const storms = Math.max(layered(at, 2.4, 3) * 1.6 + 0.6, 0.06)
      rain[i] = storms * thaw * (0.15 + high) * 0.0007
      fallen += rain[i]
    }
  }
  for (let i = 0; i < rain.length; i++) {
    if (terrain[i] < 0) rain[i] = -fallen / sea
  }
  return { width, height, terrain, water, rain }
}

/**
 * Real seconds since a rock hit, one picture later; negative while it falls.
 * However far apart pictures are, one of them shows the moment it hits.
 */
export const sinceImpact = (since: number, passed: number) =>
  since < 0 ? Math.min(since + passed, 0) : since + passed

export interface Impact {
  readonly at: Vector
  /** Of the crater, as an angle seen from the centre of the planet. */
  readonly radius: number
}

/**
 * Digs a crater and piles its rim up. What water was there is thrown to the
 * edge, and leaves as a wave.
 */
export function strike(
  { width, height, terrain, water }: Omit<Planet, "rain">,
  { at, radius }: Impact
) {
  const depth = reliefOf(width) * (0.25 + radius * 4)
  const reach = radius * 2.6
  const lift = Math.asin(at[2])
  const rowOf = (angle: number) =>
    Math.round(((Math.PI / 2 - angle) / Math.PI) * height)
  const first = Math.max(rowOf(lift + reach), 0)
  const last = Math.min(rowOf(lift - reach), height)

  for (let row = first; row < last; row++) {
    for (let column = 0; column < width; column++) {
      const place = directionOf(column, row, { width, height })
      const cos = place[0] * at[0] + place[1] * at[1] + place[2] * at[2]
      const r = Math.acos(Math.min(cos, 1)) / radius
      if (r > 2.6) continue
      const i = row * width + column
      const bowl = r < 1 ? (r * r - 1) * depth : 0
      const rim = Math.exp(-(((r - 1.05) / 0.28) ** 2)) * depth * 0.32
      terrain[i] += bowl + rim
      const wave = Math.exp(-(((r - 1.35) / 0.35) ** 2)) * depth * 0.55
      water[i] = r < 1 ? water[i] * r * r * 0.4 : water[i]
      if (water[i] > 0.4) water[i] += wave
    }
  }
}
