import {
  BufferGeometry,
  CanvasTexture,
  Color,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
} from "three"
import type { Solid } from "@/domain/immersive/diorama"
import type { ScenePalette } from "@/domain/ports/ImmersiveScene"
import type { Clock } from "./packets"
import type { Scope } from "./scope"

/** Letters in a column, from its top down, and from one to the next. */
export const ROWS = 40
const ROW = 0.46
const TOP = 11

/** Air between the floor and the rain, which never falls on the diorama. */
const CLEAR = 1.6

/** How far it goes: to the sides and, mostly, behind. */
const SIDE = 13
const BEHIND = 15

/** Where on the floor's side, from the back, the rain stops coming forward. */
const FORWARD = 9

export interface Column {
  readonly x: number
  readonly z: number
  /** From 0 to 1, a chance of its own for all that sets it apart. */
  readonly chance: number
}

/** The two steps that fill a square most evenly, however soon they stop. */
const [ACROSS, BACK] = [0.7548776662, 0.5698402911]
const GOLDEN = 0.6180339887

/**
 * Columns around the back of the floor, in the shape of a U. Any first few of
 * them cover it all: with less rain it is thinner, never cut short.
 */
export function columnsOf(count: number, { at, size }: Solid): Column[] {
  const [left, right] = [at[0] - size[0] / 2, at[0] + size[0] / 2]
  const back = at[2] - size[2] / 2
  const columns: Column[] = []
  for (let i = 1; columns.length < count; i++) {
    const across = (0.5 + i * ACROSS) % 1
    const deep = (0.5 + i * BACK) % 1
    const x = left - SIDE + across * (size[0] + SIDE * 2)
    const z = back - BEHIND + deep * (BEHIND + FORWARD)
    const beside = x < left - CLEAR || x > right + CLEAR
    if (!beside && z > back - CLEAR) continue
    columns.push({ x, z, chance: (i * GOLDEN) % 1 })
  }
  return columns
}

/** What falls: the signs code is made of. */
const LETTERS = "{}[]()<>/;:=+*&|!?#$%_01fnxtifgo"
const CELL = 64
const ACROSS_SHEET = 8
const DOWN_SHEET = LETTERS.length / ACROSS_SHEET

const VERTEX = `
uniform float time;
uniform float height;
/** Row, chance of the column, chance of the letter. */
attribute vec3 drop;
varying float light;
varying float first;
varying vec2 cell;

const float ROWS = ${ROWS.toFixed(1)};

float chance(float n) { return fract(sin(n * 91.345) * 47453.5453); }

void main() {
  float speed = mix(5.0, 11.0, chance(drop.y));
  float tail = mix(9.0, 22.0, chance(drop.y + 1.7));
  // A while with nothing between one fall and the next.
  float whole = ROWS + tail + 26.0 * chance(drop.y + 3.1);
  float head = fract(time * speed / whole + drop.y) * whole;
  float behind = head - drop.x;

  light = 0.0;
  if (behind >= 0.0 && behind < tail) {
    float left = 1.0 - behind / tail;
    // Each letter comes up in place: the light falls, the letters do not.
    light = left * left * min(behind * 2.0, 1.0);
  }
  first = 1.0 - smoothstep(0.6, 2.2, behind);
  // It comes from nowhere and goes nowhere.
  light *= smoothstep(-1.0, 6.0, drop.x) * smoothstep(ROWS, ROWS - 12.0, drop.x);

  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  light *= smoothstep(52.0, 24.0, -seen.z) * smoothstep(5.0, 11.0, -seen.z);
  if (light < 0.01) {
    // Out of the picture: what is not lit costs nothing to fill.
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }

  float turn = floor(time * 0.7 + drop.z * 9.0);
  float letter = floor(chance(drop.z + turn) * ${LETTERS.length.toFixed(1)});
  cell = vec2(mod(letter, ${ACROSS_SHEET.toFixed(1)}), floor(letter / ${ACROSS_SHEET.toFixed(1)}));
  gl_Position = projectionMatrix * seen;
  gl_PointSize = ${ROW} * projectionMatrix[1][1] * height * 0.5 / -seen.z;
}`

const FRAGMENT = `
uniform sampler2D letters;
uniform vec3 color;
uniform vec3 bright;
uniform float strength;
varying float light;
varying float first;
varying vec2 cell;
void main() {
  vec2 at = (cell + gl_PointCoord) / vec2(${ACROSS_SHEET.toFixed(1)}, ${DOWN_SHEET.toFixed(1)});
  float ink = texture2D(letters, vec2(at.x, 1.0 - at.y)).a;
  gl_FragColor = vec4(
    mix(color, bright, first),
    ink * light * strength * (1.0 + first)
  );
  #include <colorspace_fragment>
}`

function drawLetters() {
  const sheet = document.createElement("canvas")
  sheet.width = ACROSS_SHEET * CELL
  sheet.height = DOWN_SHEET * CELL
  const pen = sheet.getContext("2d")!
  pen.font = `700 ${CELL * 0.72}px "JetBrains Mono Variable", monospace`
  pen.fillStyle = "#fff"
  pen.textAlign = "center"
  pen.textBaseline = "middle"
  Array.from(LETTERS).forEach((letter, i) => {
    const [x, y] = [i % ACROSS_SHEET, Math.floor(i / ACROSS_SHEET)]
    pen.fillText(letter, (x + 0.5) * CELL, (y + 0.5) * CELL)
  })
  return sheet
}

/**
 * Code falling behind the diorama, in one call. The letters never move: a light
 * goes down each column, worked out in the graphics card from the time alone.
 */
export function createRain(
  particles: number,
  floor: Solid,
  clock: Clock,
  scope: Scope
) {
  const positions: number[] = []
  const drops: number[] = []
  columnsOf(Math.floor(particles / ROWS), floor).forEach(
    ({ x, z, chance }, c) => {
      for (let row = 0; row < ROWS; row++) {
        positions.push(x, TOP - row * ROW, z)
        drops.push(row, chance, ((c * ROWS + row) * GOLDEN) % 1)
      }
    }
  )
  const geometry = scope.own(new BufferGeometry())
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3))
  geometry.setAttribute("drop", new Float32BufferAttribute(drops, 3))

  const letters = scope.own(new CanvasTexture(drawLetters()))
  const material = scope.own(
    new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        time: clock,
        height: { value: 1 },
        letters: { value: letters },
        color: { value: new Color() },
        bright: { value: new Color() },
        strength: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    })
  )
  const mesh = new Points(geometry, material)
  // Most of it is always in sight; there is nothing to gain from checking.
  mesh.frustumCulled = false

  return {
    mesh,
    /** Letters keep their size in the world, whatever the picture's, in pixels. */
    fit(height: number) {
      material.uniforms.height.value = height
    },
    paint({ mode, muted, fg }: ScenePalette) {
      const { color, bright, strength } = material.uniforms
      color.value.set(muted)
      bright.value.set(fg)
      strength.value = mode === "dark" ? 0.4 : 0.42
    },
  }
}
