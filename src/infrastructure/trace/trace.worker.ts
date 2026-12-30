/*
 * Reads and searches off the main thread. It carries the module inside its own
 * code: the page's policy forbids every connection, fetching it included.
 */
import wasm from "./tracer.wasm?url&inline"
import { loadEngine } from "./engine"
import { fingerprintsOf } from "./evidence"
import { readHar } from "./har"
import { traceRecording } from "./traceRecording"

export interface TraceRequest {
  id: number
  recording: Blob
  marker: string
}

const bytes = Uint8Array.from(atob(wasm.slice(wasm.indexOf(",") + 1)), (c) =>
  c.charCodeAt(0)
)
const engine = loadEngine(bytes)

async function trace({ recording, marker }: TraceRequest) {
  const read = readHar(await recording.text())
  if (!read) return null
  const known = await fingerprintsOf(marker)
  return traceRecording(read, marker, await engine, known)
}

addEventListener("message", ({ data }: MessageEvent<TraceRequest>) => {
  trace(data).then(
    (visit) => postMessage({ id: data.id, answer: visit }),
    () => postMessage({ id: data.id, failed: true })
  )
})
