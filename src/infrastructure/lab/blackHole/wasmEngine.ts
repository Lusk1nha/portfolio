import { MAX_RAYS, VALUES } from "@/domain/lab/constants/light"
import type { LightEngine } from "@/domain/ports/Engine"
import type { Compiled } from "../world"

interface LightModule {
  readonly memory: WebAssembly.Memory
  rays(): number
  view(): number
  trace(width: number, height: number): void
}

export function createWasmEngine({ exports }: Compiled): LightEngine {
  const module = exports as unknown as LightModule
  // The module's memory never grows, so these views stay valid.
  const at = (start: number, length: number) =>
    new Float32Array(module.memory.buffer, start, length)
  const camera = at(module.view(), 10)

  return {
    kind: "wasm",
    rays: at(module.rays(), MAX_RAYS * VALUES),
    trace(view, width, height) {
      camera.set(view)
      module.trace(width, height)
    },
  }
}
