// @vitest-environment node
import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { VALUES } from "@/domain/lab/constants/light"
import { holeCamera, viewOf } from "@/domain/lab/blackHole"
import { dot, normalize, rayThrough } from "@/domain/lab/camera"
import { compileBytes } from "../compile"
import { createTypescriptEngine } from "./typescriptEngine"
import { createWasmEngine } from "./wasmEngine"

const WIDTH = 160
const HEIGHT = 90

const compiled = async () => {
  const file = fs.readFileSync("src/infrastructure/lab/blackHole/light.wasm")
  return createWasmEngine(await compileBytes(new Uint8Array(file).buffer))
}

describe("light engines", () => {
  it.each([0, 7, 30])("Rust and TypeScript agree, at %i s", async (seconds) => {
    const view = viewOf(holeCamera(seconds, WIDTH / HEIGHT))
    const [wasm, typescript] = [await compiled(), createTypescriptEngine()]
    wasm.trace(view, WIDTH, HEIGHT)
    typescript.trace(view, WIDTH, HEIGHT)

    // Light that nearly circles the hole for ever is chaotic: a few rays may
    // end elsewhere in single precision than in double.
    const total = WIDTH * HEIGHT * VALUES
    let apart = 0
    for (let i = 0; i < total; i++) {
      if (Math.abs(wasm.rays[i] - typescript.rays[i]) > 0.01) apart++
    }
    expect(apart / total).toBeLessThan(0.005)
  })

  it("light passing closer than the square root of 27 falls in", () => {
    const camera = holeCamera(7, WIDTH / HEIGHT)
    const engine = createTypescriptEngine()
    engine.trace(viewOf(camera), WIDTH, HEIGHT)
    const distance = Math.hypot(...camera.eye)

    for (let i = 0; i < WIDTH * HEIGHT; i++) {
      const ray = normalize(
        rayThrough(camera, {
          x: (((i % WIDTH) + 0.5) / WIDTH) * 2 - 1,
          y: ((Math.floor(i / WIDTH) + 0.5) / HEIGHT) * 2 - 1,
        })
      )
      const away = dot(ray, camera.eye) / distance
      // How far from the centre the light would pass if nothing bent it.
      const aim =
        (distance * Math.sqrt(1 - away * away)) / Math.sqrt(1 - 2 / distance)
      if (Math.abs(aim - Math.sqrt(27)) < 0.1) continue
      expect(engine.rays[i * VALUES + 2] === 1).toBe(aim < Math.sqrt(27))
    }
  })
})
