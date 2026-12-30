/*
 * Scans off the main thread. It carries the module inside its own code: the
 * page's policy forbids every connection, fetching it included.
 */
import wasm from "./redactor.wasm?url&inline"
import { loadEngine } from "./engine"

export interface ScanRequest {
  id: number
  text: string
  terms: readonly string[]
}

const bytes = Uint8Array.from(atob(wasm.slice(wasm.indexOf(",") + 1)), (c) =>
  c.charCodeAt(0)
)
const engine = loadEngine(bytes)

addEventListener("message", ({ data }: MessageEvent<ScanRequest>) => {
  engine.then(
    ({ scan }) => {
      try {
        postMessage({ id: data.id, findings: scan(data.text, data.terms) })
      } catch {
        postMessage({ id: data.id, failed: true })
      }
    },
    () => postMessage({ id: data.id, failed: true })
  )
})
