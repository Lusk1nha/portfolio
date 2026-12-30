import type { Recording } from "@/domain/trace/recording"
import type { TracedVisit } from "@/domain/trace/trail"
import type { Engine } from "./engine"
import { evidence, type Fingerprints } from "./evidence"

/** Looks for the marker in everything that was sent. */
export function traceRecording(
  { page, dispatches }: Recording,
  marker: string,
  engine: Engine,
  known: Fingerprints = { plain: marker }
): TracedVisit {
  return {
    page,
    dispatches: dispatches.map(({ url, method, surfaces }) => {
      const read = surfaces.map(({ place, name, bytes, damaged }) => {
        const { trails, unread } = engine.trace(bytes, marker)
        const found = trails.map((steps) => ({
          place,
          name,
          steps,
          seen: evidence(bytes, steps, known),
        }))
        const reason = damaged ? ("damaged" as const) : unread
        return { found, lost: reason ? [{ place, name, reason }] : [] }
      })
      return {
        url,
        method,
        trails: read.flatMap(({ found }) => found),
        unread: read.flatMap(({ lost }) => lost),
      }
    }),
  }
}
