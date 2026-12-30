import type { Tracer } from "@/domain/ports/Tracer"
import { Report } from "@/domain/trace/report"

/** A long visit, with every answer in it, stays under this. */
const LARGEST = 256 << 20

export type TraceProblem = "too-large" | "not-har" | "empty" | "engine"

export type TraceResult =
  | { readonly ok: true; readonly report: Report }
  | { readonly ok: false; readonly problem: TraceProblem }

/** From the recording of a visit to who received the marker. */
export class TraceVisit {
  private readonly tracer: Tracer

  constructor(tracer: Tracer) {
    this.tracer = tracer
  }

  async execute(recording: Blob, marker: string): Promise<TraceResult> {
    // Refused by its size alone: reading it could take the tab down.
    if (recording.size > LARGEST) return { ok: false, problem: "too-large" }
    try {
      const visit = await this.tracer.trace(recording, marker)
      if (!visit) return { ok: false, problem: "not-har" }
      if (!visit.dispatches.length) return { ok: false, problem: "empty" }
      return { ok: true, report: new Report(visit) }
    } catch {
      return { ok: false, problem: "engine" }
    }
  }
}
