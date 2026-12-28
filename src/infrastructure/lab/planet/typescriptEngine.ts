import type { Planet } from "@/domain/lab/planet"
import type { ErosionEngine } from "@/domain/ports/Engine"

// The same constants as wasm/planet/src/lib.rs, explained there.
const PULL = 0.22
const DRAG = 0.985
const CAPACITY = 2.6
const EXCHANGE = 0.08
const STEEP = 0.8
const SLIDE = 0.06
const SOAK = 0.2
const SOFTEN = 0.5
const STILL = 1e-7

export function createTypescriptEngine(planet: Planet): ErosionEngine {
  const { width, height } = planet
  const cells = width * height
  const terrain = planet.terrain.slice()
  const water = planet.water.slice()
  const rain = planet.rain.slice()
  const silt = new Float32Array(cells)
  const toLeft = new Float32Array(cells)
  const toRight = new Float32Array(cells)
  const toUp = new Float32Array(cells)
  const toDown = new Float32Array(cells)
  // Only the rows around the current one are ever needed.
  const murk = Array.from({ length: 4 }, () => new Float32Array(width))
  const slip = Array.from({ length: 4 }, () => new Float32Array(width))

  // Water the clouds are meant to drop in one step, and the share of it that
  // the sea really gave up in the last one.
  const clouds = rain.reduce((sum, x) => sum + Math.max(x, 0), 0)
  let shower = 1
  let dried = 0

  /** Soil that comes to a cell from one beside it. Both work out the same. */
  function trade(rise: number, shallow: number, wet: number) {
    const excess =
      rise > STEEP ? rise - STEEP : rise < -STEEP ? rise + STEEP : 0
    return excess * SLIDE + rise * (shallow < wet ? shallow : wet) * SOFTEN
  }

  /** Works out where the water of one row wants to go. */
  function push(y: number) {
    const row = y * width
    const above = y > 0 ? row - width : row
    const below = y + 1 < height ? row + width : row
    const murkHere = murk[y % 4]
    const slipHere = slip[y % 4]

    for (let x = 0; x < width; x++) {
      const i = row + x
      const l = x > 0 ? i - 1 : row + width - 1
      const r = x + 1 < width ? i + 1 : row
      const u = above + x
      const d = below + x
      const here = terrain[i]
      const depth = water[i]
      const level = here + depth

      let a = toLeft[i] * DRAG + (level - terrain[l] - water[l]) * PULL
      let b = toRight[i] * DRAG + (level - terrain[r] - water[r]) * PULL
      let c = toUp[i] * DRAG + (level - terrain[u] - water[u]) * PULL
      let e = toDown[i] * DRAG + (level - terrain[d] - water[d]) * PULL
      if (a <= STILL) a = 0
      if (b <= STILL) b = 0
      if (c <= STILL) c = 0
      if (e <= STILL) e = 0
      // No cell gives away more than it has.
      const wanted = a + b + c + e + 1e-6
      const share = depth < wanted ? depth / wanted : 1
      toLeft[i] = a * share
      toRight[i] = b * share
      toUp[i] = c * share
      toDown[i] = e * share

      murkHere[x] = silt[i] / (depth + 1e-4)

      const shallow = depth < SOAK ? depth : SOAK
      slipHere[x] =
        trade(terrain[l] - here, shallow, water[l]) +
        trade(terrain[r] - here, shallow, water[r]) +
        trade(terrain[u] - here, shallow, water[u]) +
        trade(terrain[d] - here, shallow, water[d])
    }
  }

  /** Moves the water and the silt of one row, and the ground with them. */
  function carry(y: number) {
    const row = y * width
    const up = y > 0 ? y - 1 : y
    const down = y + 1 < height ? y + 1 : y
    const above = up * width
    const below = down * width
    const murkHere = murk[y % 4]
    const murkUp = murk[up % 4]
    const murkDown = murk[down % 4]
    const slipHere = slip[y % 4]
    // Nothing comes from beyond a pole, and nothing ever flows towards it.
    const fromUp = y > 0 ? toDown : toUp
    const fromDown = y + 1 < height ? toUp : toDown

    for (let x = 0; x < width; x++) {
      const i = row + x
      const xl = x > 0 ? x - 1 : width - 1
      const xr = x + 1 < width ? x + 1 : 0
      const outLeft = toLeft[i]
      const outRight = toRight[i]
      const outUp = toUp[i]
      const outDown = toDown[i]
      const inLeft = toRight[row + xl]
      const inRight = toLeft[row + xr]
      const inUp = fromUp[above + x]
      const inDown = fromDown[below + x]
      const leaving = outLeft + outRight + outUp + outDown
      const depth = Math.max(
        0,
        water[i] - leaving + inLeft + inRight + inUp + inDown
      )
      const brought =
        inLeft * murkHere[xl] +
        inRight * murkHere[xr] +
        inUp * murkUp[x] +
        inDown * murkDown[x]
      const carried = Math.max(0, silt[i] - murkHere[x] * leaving + brought)

      const east = inLeft + outRight - inRight - outLeft
      const south = inUp + outDown - inDown - outUp
      // The bed of deep water is sheltered.
      const holds =
        (Math.sqrt(east * east + south * south) * CAPACITY) / (1 + depth)
      const traded = (holds - carried) * EXCHANGE

      terrain[i] += slipHere[x] - traded
      silt[i] = carried + traded
      const sky = rain[i]
      if (sky > 0) water[i] = depth + sky * shower
      else {
        const dries = -sky < depth ? -sky : depth
        dried += dries
        water[i] = depth - dries
      }
    }
  }

  function step() {
    // A row is carried as soon as the next one has pushed, while both are
    // still in the processor's cache.
    for (let y = 0; y < height; y++) {
      push(y)
      if (y > 0) carry(y - 1)
    }
    carry(height - 1)
    // What the sea gave up in this step falls in the next.
    shower = clouds > 0 ? dried / clouds : 0
    dried = 0
  }

  return { kind: "typescript", terrain, water, rain, step }
}
