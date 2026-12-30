import { useCallback, useEffect, useRef, useState } from "react"
import { CleanText } from "@/application/use-cases/redaction/CleanText"
import type { Scanner } from "@/domain/ports/Scanner"
import type { Redaction } from "@/domain/redaction/redaction"
import {
  MAX_LENGTH,
  parseTerms,
  type SourceProblem,
} from "@/domain/redaction/source"

export interface Source {
  name: string
  text: string
}

export type Problem = SourceProblem | "engine"

export type CleanerState =
  | { status: "idle" }
  | { status: "working"; source: Source }
  | {
      status: "done"
      source: Source
      redaction: Redaction
      took: number
      decoded: number
    }
  | { status: "failed"; problem: Problem; name: string; size: number }

/** The adapter and its worker arrive after the first paint. */
function lazyScanner(): Scanner {
  let loading: Promise<Scanner> | null = null
  const load = () =>
    (loading ??= import("@/infrastructure/redaction/workerScanner").then(
      (module) => module.createWorkerScanner()
    ))
  // Fetched when idle, so the tool already works if the network goes away.
  setTimeout(() => void load(), 600)
  return {
    scan: async (text, terms) => (await load()).scan(text, terms),
    dispose: () => void loading?.then((scanner) => scanner.dispose()),
  }
}

export function useCleaner() {
  const [state, setState] = useState<CleanerState>({ status: "idle" })
  const scanner = useRef<Scanner | null>(null)
  /** Only the latest request may change the screen. */
  const run = useRef(0)

  useEffect(() => {
    const lazy = (scanner.current = lazyScanner())
    return () => lazy.dispose()
  }, [])

  const fail = useCallback((problem: Problem, name: string, size: number) => {
    run.current++
    setState({ status: "failed", problem, name, size })
  }, [])

  const clean = useCallback(
    async (text: string, name: string, terms = "", quiet?: Redaction) => {
      const mine = ++run.current
      const source = { name, text }
      // Scanning the same text again keeps the result on screen.
      if (!quiet) setState({ status: "working", source })
      const started = performance.now()
      const result = await new CleanText(scanner.current!).execute(
        text,
        parseTerms(terms)
      )
      if (mine !== run.current) return
      if (!result.ok) return fail(result.problem, name, text.length)
      setState({
        status: "done",
        source,
        redaction: quiet ? result.redaction.following(quiet) : result.redaction,
        took: performance.now() - started,
        decoded: result.decoded,
      })
    },
    [fail]
  )

  const read = useCallback(
    async (file: File, terms = "") => {
      // Refused by its size alone: reading it could take the tab down.
      if (file.size > MAX_LENGTH) return fail("too-large", file.name, file.size)
      const mine = ++run.current
      let text: string
      try {
        text = await file.text()
      } catch {
        if (mine === run.current) fail("engine", file.name, file.size)
        return
      }
      // Something else may have been asked for while the file was read.
      if (mine === run.current) await clean(text, file.name, terms)
    },
    [clean, fail]
  )

  const change = useCallback((redaction: Redaction) => {
    setState((now) => (now.status === "done" ? { ...now, redaction } : now))
  }, [])

  const reset = useCallback(() => {
    run.current++
    setState({ status: "idle" })
  }, [])

  /** Brings back a result that was replaced or cleared. */
  const restore = useCallback((previous: CleanerState) => {
    run.current++
    setState(previous)
  }, [])

  return { state, clean, read, change, reset, restore }
}
