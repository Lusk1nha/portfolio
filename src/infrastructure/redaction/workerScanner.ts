import type { Scanner } from "@/domain/ports/Scanner"
import type { Finding } from "@/domain/redaction/finding"
import { askWorker } from "@/infrastructure/workers/askWorker"
// Inlined, so it starts from a blob and inherits the page's security policy.
import ScanWorker from "./scan.worker?worker&inline"

export function createWorkerScanner(): Scanner {
  const { ask, dispose } = askWorker<
    { text: string; terms: readonly string[] },
    Finding[]
  >(() => new ScanWorker())
  return { scan: (text, terms) => ask({ text, terms }), dispose }
}
