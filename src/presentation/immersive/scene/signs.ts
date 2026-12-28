import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  SRGBColorSpace,
} from "three"
import type { Sign } from "@/domain/immersive/diorama"
import type { Scope } from "./scope"

/** Height of the letters on the floor, as in the drawing. */
export const LETTER = 0.62

/** One row of the sheet per sign, in pixels. */
const ROW = 96
const SHEET = 1024
const FONT = 74

/** Names painted on the floor, all out of one sheet of letters. */
export function createSigns(signs: readonly Sign[], scope: Scope) {
  const sheet = document.createElement("canvas")
  sheet.width = sheet.height = SHEET
  const pen = sheet.getContext("2d")!
  pen.font = `700 ${FONT}px "JetBrains Mono Variable", monospace`
  pen.fillStyle = "#fff"
  pen.textBaseline = "alphabetic"

  const positions: number[] = []
  const uvs: number[] = []
  const unit = LETTER / FONT
  signs.forEach(({ text, at: [x, z] }, i) => {
    const baseline = i * ROW + FONT
    pen.fillText(text, 0, baseline)
    const width = Math.min(pen.measureText(text).width, SHEET)
    const [back, front] = [z - FONT * unit, z + (ROW - FONT) * unit]
    const [top, bottom] = [1 - (i * ROW) / SHEET, 1 - ((i + 1) * ROW) / SHEET]
    const right = x + width * unit
    for (const [px, pz, u, v] of [
      [x, back, 0, top],
      [x, front, 0, bottom],
      [right, front, width / SHEET, bottom],
      [x, back, 0, top],
      [right, front, width / SHEET, bottom],
      [right, back, width / SHEET, top],
    ]) {
      positions.push(px, 0.014, pz)
      uvs.push(u, v)
    }
  })

  const map = scope.own(new CanvasTexture(sheet))
  map.colorSpace = SRGBColorSpace
  // Seen at a slant: without it, far letters turn to mud.
  map.anisotropy = 8
  const geometry = scope.own(new BufferGeometry())
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(positions), 3)
  )
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2))
  const material = scope.own(
    new MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  )
  return new Mesh(geometry, material)
}
