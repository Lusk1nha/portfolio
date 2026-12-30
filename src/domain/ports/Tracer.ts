import type { TracedVisit } from "@/domain/trace/trail"

/** Looks for the marker in a recording, wherever the engine happens to run. */
export interface Tracer {
  /** `null` when the file is not a recording. */
  trace(recording: Blob, marker: string): Promise<TracedVisit | null>
  dispose(): void
}
