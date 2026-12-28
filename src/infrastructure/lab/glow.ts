import { fitWorld, HOLES } from "@/domain/lab/galaxy"

/** How much of the light stays from one frame to the next, out of 256. */
const TRAIL = 200

/** Light that piles up beyond this looks the same. */
const BRIGHTEST = 2047

/** The sky is dark in every theme: the panels are a window, not a surface. */
export const SKY = "#05070c"

/** Stops from faint to blazing: ember, the amber of the logo, near white. */
const STOPS: [number, number, number, number][] = [
  [0, 5, 7, 12],
  [0.18, 92, 40, 22],
  [0.45, 255, 159, 56],
  [0.75, 255, 214, 150],
  [1, 255, 250, 240],
]

/**
 * Accumulated light to ImageData pixel (0xAABBGGRR). The curve lifts faint
 * trails and saves the white for where thousands of stars overlap.
 */
const SHADES = Uint32Array.from({ length: BRIGHTEST + 1 }, (_, light) => {
  const t = 1 - Math.exp((-4 * light) / BRIGHTEST)
  const level = Math.min(t / (1 - Math.exp(-4)), 1)
  const next = STOPS.findIndex(([at]) => at >= level)
  const [a, ...from] = STOPS[Math.max(next - 1, 0)]
  const [b, ...to] = STOPS[Math.max(next, 0)]
  const mix = b === a ? 0 : (level - a) / (b - a)
  const [r, g, blue] = from.map((c, i) => Math.round(c + (to[i] - c) * mix))
  return ((255 << 24) | (blue << 16) | (g << 8) | r) >>> 0
})

/** Additive starlight with trails, on a plain 2D canvas. */
export function createGlow(
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  width: number,
  height: number
) {
  const image = context.createImageData(width, height)
  const pixels = new Uint32Array(image.data.buffer)
  const light = new Uint16Array(width * height)
  const world = fitWorld(width, height)

  function add(x: number, y: number, amount: number) {
    if (x >= 0 && x < width && y >= 0 && y < height) {
      const i = y * width + x
      light[i] = Math.min(light[i] + amount, BRIGHTEST)
    }
  }

  /** A soft disc; hollow ones leave their middle dark. */
  function spot(x: number, y: number, radius: number, hollow: boolean) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const d = Math.hypot(dx, dy) / radius
        if (d > 1) continue
        if (!hollow) add(x + dx, y + dy, (1 - d) * (1 - d) * 420)
        else if (d > 0.7) add(x + dx, y + dy, 700)
      }
    }
  }

  return {
    draw(state: Float32Array) {
      const count = state.length / 5
      for (let i = 0; i < light.length; i++) {
        light[i] = (light[i] * TRAIL) >> 8
      }
      // Fewer stars each burn brighter, so any count lights the sky alike.
      const flux = Math.sqrt(4096 / count)

      for (let i = 2; i < count - HOLES; i++) {
        const x = (state[i] * world.scale + world.x) | 0
        const y = (state[count + i] * world.scale + world.y) | 0
        const vx = state[count * 2 + i]
        const vy = state[count * 3 + i]
        // Fast stars burn hotter.
        const amount = (60 + Math.min(vx * vx + vy * vy, 8) * 14) * flux
        add(x, y, amount)
        add(x + 1, y, amount / 3)
        add(x - 1, y, amount / 3)
        add(x, y + 1, amount / 3)
        add(x, y - 1, amount / 3)
      }

      // The two cores, then whatever black holes were thrown.
      for (const i of [0, 1, count - 4, count - 3, count - 2, count - 1]) {
        if (state[count * 4 + i] === 0) continue
        const x = (state[i] * world.scale + world.x) | 0
        const y = (state[count + i] * world.scale + world.y) | 0
        spot(x, y, i < 2 ? 9 : 10, i >= 2)
      }

      for (let i = 0; i < light.length; i++) pixels[i] = SHADES[light[i]]
      context.putImageData(image, 0, 0)
    },
    clear: () => light.fill(0),
  }
}
