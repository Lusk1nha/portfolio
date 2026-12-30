import type { Finding } from "@/domain/redaction/finding"

interface Exports {
  memory: WebAssembly.Memory
  alloc(length: number): number
  dealloc(pointer: number, length: number): void
  names_pointer(): number
  names_length(): number
  scan(
    text: number,
    textLength: number,
    terms: number,
    termsLength: number
  ): number
  answer_pointer(): number
}

export interface Engine {
  /** Every rule of the module, in the order of their numbers. */
  readonly detectors: readonly string[]
  scan(text: string, terms: readonly string[]): Finding[]
}

/** Speaks to `redactor.wasm`; it runs wherever its bytes can be read. */
export async function loadEngine(
  bytes: Uint8Array<ArrayBuffer>
): Promise<Engine> {
  const { instance } = await WebAssembly.instantiate(bytes, {})
  const wasm = instance.exports as unknown as Exports
  const encoder = new TextEncoder()

  // Both calls may grow the memory: the buffer is taken after them.
  const namesAt = wasm.names_pointer()
  const namesLength = wasm.names_length()
  const detectors = new TextDecoder()
    .decode(new Uint8Array(wasm.memory.buffer, namesAt, namesLength))
    .split("\n")

  /** Copies a string into the module, for `dealloc` to give back. */
  function write(value: string): [number, number] {
    const data = encoder.encode(value)
    const pointer = wasm.alloc(data.length)
    // The memory may have grown: the view is made after allocating.
    new Uint8Array(wasm.memory.buffer, pointer, data.length).set(data)
    return [pointer, data.length]
  }

  return {
    detectors,
    scan(text, terms) {
      const input = write(text)
      const hidden = write(terms.join("\n"))
      const count = wasm.scan(...input, ...hidden)
      const at = wasm.answer_pointer()
      const answer = new Uint32Array(wasm.memory.buffer, at, count * 3)
      const findings = Array.from({ length: count }, (_, i): Finding => {
        const kind = answer[i * 3 + 2]
        return {
          start: answer[i * 3],
          end: answer[i * 3 + 1],
          detector: detectors[kind >> 1],
          sure: !(kind & 1),
        }
      })
      wasm.dealloc(...input)
      wasm.dealloc(...hidden)
      return findings
    },
  }
}
