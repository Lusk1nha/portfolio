import {
  STEPS,
  type Reading,
  type Step,
  type Trail,
  type Unread,
} from "@/domain/trace/trail"

interface Exports {
  memory: WebAssembly.Memory
  alloc(length: number): number
  dealloc(pointer: number, length: number): void
  names_pointer(): number
  names_length(): number
  trace(
    bytes: number,
    bytesLength: number,
    marker: number,
    markerLength: number
  ): number
  answer_pointer(): number
}

/** In the order of `Outcome`, in the module. */
const OUTCOMES: readonly (Unread | null)[] = [null, "opaque", "cut"]

export interface Engine {
  /** Every step the module knows, in the order of their numbers. */
  readonly steps: readonly Step[]
  trace(bytes: Uint8Array, marker: string): Reading
}

/** Speaks to `tracer.wasm`; it runs wherever its bytes can be read. */
export async function loadEngine(
  module: Uint8Array<ArrayBuffer>
): Promise<Engine> {
  const { instance } = await WebAssembly.instantiate(module, {})
  const wasm = instance.exports as unknown as Exports

  // Both calls may grow the memory: the buffer is taken after them.
  const namesAt = wasm.names_pointer()
  const namesLength = wasm.names_length()
  const steps = new TextDecoder()
    .decode(new Uint8Array(wasm.memory.buffer, namesAt, namesLength))
    .split("\n") as Step[]
  if (steps.some((step) => !(step in STEPS))) throw new Error("unknown step")

  /** Copies bytes into the module, for `dealloc` to give back. */
  function write(data: Uint8Array): [number, number] {
    const pointer = wasm.alloc(data.length)
    // The memory may have grown: the view is made after allocating.
    new Uint8Array(wasm.memory.buffer, pointer, data.length).set(data)
    return [pointer, data.length]
  }

  return {
    steps,
    trace(bytes, marker) {
      const input = write(bytes)
      const wanted = write(new TextEncoder().encode(marker))
      const length = wasm.trace(...input, ...wanted)
      const at = wasm.answer_pointer()
      const [outcome, ...rest] = new Uint32Array(wasm.memory.buffer, at, length)
      wasm.dealloc(...input)
      wasm.dealloc(...wanted)

      const trails: Trail[] = []
      while (rest.length) {
        trails.push(rest.splice(0, rest.shift()!).map((step) => steps[step]))
      }
      return { trails, unread: OUTCOMES[outcome] }
    },
  }
}
