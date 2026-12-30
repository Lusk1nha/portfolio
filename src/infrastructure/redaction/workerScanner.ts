import type { Scanner } from "@/domain/ports/Scanner"
import type { Finding } from "@/domain/redaction/finding"
// Inlined, so it starts from a blob and inherits the page's security policy.
import ScanWorker from "./scan.worker?worker&inline"

interface Answer {
  id: number
  findings?: Finding[]
  failed?: boolean
}

type Waiting = {
  resolve: (findings: Finding[]) => void
  reject: (reason: Error) => void
}

export function createWorkerScanner(): Scanner {
  let worker: Worker | null = null
  let lastId = 0
  const waiting = new Map<number, Waiting>()

  function fail(reason: string) {
    for (const { reject } of waiting.values()) reject(new Error(reason))
    waiting.clear()
    worker?.terminate()
    worker = null
  }

  function start() {
    const next = new ScanWorker()
    next.onmessage = ({ data }: MessageEvent<Answer>) => {
      const request = waiting.get(data.id)
      waiting.delete(data.id)
      if (data.failed) request?.reject(new Error("scan failed"))
      else request?.resolve(data.findings!)
    }
    next.onerror = () => fail("worker failed")
    return next
  }

  return {
    scan(text, terms) {
      const id = ++lastId
      return new Promise((resolve, reject) => {
        waiting.set(id, { resolve, reject })
        worker ??= start()
        worker.postMessage({ id, text, terms })
      })
    },
    dispose: () => fail("disposed"),
  }
}
