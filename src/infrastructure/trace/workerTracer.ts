import type { Tracer } from "@/domain/ports/Tracer"
import type { TracedVisit } from "@/domain/trace/trail"
import { askWorker } from "@/infrastructure/workers/askWorker"
// Inlined, so it starts from a blob and inherits the page's security policy.
import TraceWorker from "./trace.worker?worker&inline"

export function createWorkerTracer(): Tracer {
  const { ask, dispose } = askWorker<
    { recording: Blob; marker: string },
    TracedVisit | null
  >(() => new TraceWorker())
  return { trace: (recording, marker) => ask({ recording, marker }), dispose }
}
