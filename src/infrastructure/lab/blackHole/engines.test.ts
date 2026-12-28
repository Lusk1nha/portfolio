// @vitest-environment node
import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { VALUES } from "@/domain/lab/constants/light"
import { holeCamera, viewOf } from "@/domain/lab/blackHole"
import { dot, normalize, rayThrough } from "@/domain/lab/camera"
import type { LightEngine } from "@/domain/ports/Engine"
import { compileBytes } from "../compile"
import { createTypescriptEngine } from "./typescriptEngine"
import { createWasmEngine } from "./wasmEngine"

const inRust = async () => {
  const file = fs.readFileSync("src/infrastructure/lab/blackHole/light.wasm")
  return createWasmEngine(await compileBytes(new Uint8Array(file).buffer))
}
const ENGINES: [string, () => Promise<LightEngine>][] = [
  ["Rust", inRust],
  ["TypeScript", async () => createTypescriptEngine()],
]

/**
 * Where the shadow ends, as how far from the centre light would pass if nothing
 * bent it: between the furthest ray that fell in and the closest that did not.
 */
function shadowOf(engine: LightEngine, width: number, height: number) {
  const camera = holeCamera(7, width / height)
  engine.trace(viewOf(camera), width, height)
  const distance = Math.hypot(...camera.eye)
  let fell = 0
  let left = Infinity
  for (let i = 0; i < width * height; i++) {
    const ray = normalize(
      rayThrough(camera, {
        x: (((i % width) + 0.5) / width) * 2 - 1,
        y: ((Math.floor(i / width) + 0.5) / height) * 2 - 1,
      })
    )
    const away = dot(ray, camera.eye) / distance
    const aim =
      (distance * Math.sqrt(1 - away * away)) / Math.sqrt(1 - 2 / distance)
    // Light that never leaves has no angle at which it does.
    if (engine.rays[i * VALUES + 3] === 0) fell = Math.max(fell, aim)
    else left = Math.min(left, aim)
  }
  return { fell, left }
}

describe("light engines", () => {
  it.each([
    { width: 160, height: 90, seconds: 0 },
    { width: 160, height: 90, seconds: 7 },
    { width: 160, height: 90, seconds: 30 },
    { width: 1280, height: 720, seconds: 7 },
  ])(
    "Rust and TypeScript agree on $width by $height rays, at $seconds s",
    async ({ width, height, seconds }) => {
      const view = viewOf(holeCamera(seconds, width / height))
      const [wasm, typescript] = [await inRust(), createTypescriptEngine()]
      wasm.trace(view, width, height)
      typescript.trace(view, width, height)

      // Light that nearly circles the hole for ever is chaotic: a few rays may
      // end elsewhere in single precision than in double.
      const total = width * height * VALUES
      let apart = 0
      for (let i = 0; i < total; i++) {
        if (Math.abs(wasm.rays[i] - typescript.rays[i]) > 0.01) apart++
      }
      expect(apart / total).toBeLessThan(0.001)
    }
  )

  it.each(ENGINES)(
    "the shadow in %s has the radius theory gives, within 0.2%%",
    async (_, create) => {
      const { fell, left } = shadowOf(await create(), 1280, 720)
      const theory = Math.sqrt(27)

      expect(Math.abs((fell + left) / 2 / theory - 1)).toBeLessThan(0.002)
      // And its edge is sharp: no ray falls in from outside it, or the reverse.
      expect(Math.abs(fell - left) / theory).toBeLessThan(0.004)
    }
  )
})
