import { useCallback, useEffect, useRef, useState } from "react"
import {
  TraceVisit,
  type TraceProblem,
} from "@/application/use-cases/trace/TraceVisit"
import type { Tracer } from "@/domain/ports/Tracer"
import type { Report } from "@/domain/trace/report"

interface Done {
  status: "done"
  report: Report
  marker: string
  example: boolean
}

export type TracerState =
  | { status: "idle" }
  | { status: "working" }
  | Done
  | { status: "failed"; problem: TraceProblem; name: string; size: number }

/** The adapter and its worker arrive after the first paint. */
function lazyTracer(): Tracer {
  let loading: Promise<Tracer> | null = null
  const load = () =>
    (loading ??= import("@/infrastructure/trace/workerTracer").then((module) =>
      module.createWorkerTracer()
    ))
  // Fetched when idle, so the tool already works if the network goes away.
  setTimeout(() => void load(), 600)
  return {
    trace: async (recording, marker) => (await load()).trace(recording, marker),
    dispose: () => void loading?.then((tracer) => tracer.dispose()),
  }
}

export function useTracer() {
  const [state, setState] = useState<TracerState>({ status: "idle" })
  const tracer = useRef<Tracer | null>(null)
  /** Only the latest request may change the screen. */
  const run = useRef(0)

  useEffect(() => {
    const lazy = (tracer.current = lazyTracer())
    return () => lazy.dispose()
  }, [])

  const trace = useCallback(
    async (recording: File, marker: string, example = false) => {
      const mine = ++run.current
      setState({ status: "working" })
      const result = await new TraceVisit(tracer.current!).execute(
        recording,
        marker
      )
      if (mine !== run.current) return
      const { name, size } = recording
      setState(
        result.ok
          ? { status: "done", report: result.report, marker, example }
          : { status: "failed", problem: result.problem, name, size }
      )
    },
    []
  )

  const change = useCallback((report: Report) => {
    setState((now) => (now.status === "done" ? { ...now, report } : now))
  }, [])

  const reset = useCallback(() => {
    run.current++
    setState({ status: "idle" })
  }, [])

  /** Brings back a result that was replaced or cleared. */
  const restore = useCallback((previous: TracerState) => {
    run.current++
    setState(previous)
  }, [])

  return { state, trace, change, reset, restore }
}
