import { useCallback, useMemo, useRef, useState } from "react"
import type { Language } from "@/domain/value-objects/Language"
import { ThemeProvider } from "@/presentation/contexts/ThemeContext"
import { toolButton } from "@/presentation/tool/buttons"
import { Briefing } from "@/presentation/tool/components/Briefing"
import { DropTarget } from "@/presentation/tool/components/DropTarget"
import { Header } from "@/presentation/tool/components/Header"
import { Signature } from "@/presentation/tool/components/Signature"
import { Toast } from "@/presentation/tool/components/Toast"
import { TrustDialog } from "@/presentation/tool/components/TrustDialog"
import { useOffline } from "@/presentation/tool/offline/useOffline"
import { useDrop } from "@/presentation/tool/useDrop"
import { useToast } from "@/presentation/tool/useToast"
import { useWords } from "@/presentation/tool/useWords"
import { Guide } from "./components/Guide"
import { Hero } from "./components/Hero"
import { Print } from "./components/Print"
import { Reading } from "./components/Reading"
import { Result } from "./components/Result"
import { EXAMPLE_MARKER, exampleRecording } from "./example"
import { DICTIONARIES, fill } from "./i18n"
import type { PrintHandle } from "./print/mountPrint"
import { useCopied } from "./useCopied"
import { useMarker } from "./useMarker"
import { useTracer } from "./useTracer"

const canRecord = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches

export function TracerApp({ initialLanguage }: { initialLanguage: Language }) {
  const { language, t, choose } = useWords(
    initialLanguage,
    DICTIONARIES,
    "/rastro"
  )
  const marker = useMarker()
  const { state, trace, change, reset, restore } = useTracer()
  const { message, held, hold, toast, dismiss } = useToast()
  const [trust, setTrust] = useState(false)
  const [guiding, setGuiding] = useState(false)
  /** The show is for the first time; after it, a result comes at once. */
  const [seen, setSeen] = useState(false)
  const { copied, copy: copyMarker } = useCopied(() => toast(t.toastNoCopy))
  const print = useRef<PrintHandle | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const ready = useCallback(() => {
    // It would cover the step that is being read.
    if (!guiding) toast(t.toastOfflineReady)
  }, [toast, t, guiding])
  const { offline, installable, ios, install } = useOffline(ready)
  const onSeen = useCallback(() => setSeen(true), [])

  const start = useCallback(
    (recording: File, wanted: string, example = false) => {
      if (state.status === "done") {
        toast(t.toastReplaced, () => restore(state))
      }
      void trace(recording, wanted, example)
    },
    [state, trace, restore, toast, t]
  )
  const startFile = useCallback(
    (recording: File) => {
      if (marker) start(recording, marker)
    },
    [marker, start]
  )
  const dragging = useDrop({ onFile: startFile })

  const another = () => {
    if (state.status === "done") {
      toast(t.toastCleared, () => {
        setGuiding(false)
        restore(state)
      })
    }
    setGuiding(canRecord())
    reset()
  }

  const idle = state.status === "idle"
  const report = state.status === "done" ? state.report : null
  const example = useMemo(
    () => () => start(exampleRecording(), EXAMPLE_MARKER, true),
    [start]
  )
  const pick = () => file.current?.click()

  return (
    <ThemeProvider>
      <div
        aria-hidden
        className="backdrop-grid pointer-events-none fixed inset-0"
      />
      <Print handle={print} />
      <Header
        name="rastro"
        t={t}
        language={language}
        onLanguage={choose}
        onTrust={() => setTrust(true)}
        offline={offline}
        onInstall={
          installable
            ? () => (ios ? toast(t.installIos) : install())
            : undefined
        }
      />
      <main id="main" className="relative">
        {idle && !guiding && (
          <Hero
            t={t}
            marker={marker}
            onStart={() => {
              if (marker) void copyMarker(marker)
              setGuiding(true)
              window.scrollTo(0, 0)
            }}
            onFile={pick}
            onExample={example}
            onTrust={() => setTrust(true)}
            toast={toast}
          />
        )}
        {idle && guiding && marker && (
          <Guide
            t={t}
            marker={marker}
            copied={copied}
            onCopy={() => void copyMarker(marker)}
            onFile={pick}
            onLeave={() => setGuiding(false)}
          />
        )}
        {(state.status === "working" || (report && !seen)) && (
          <Reading
            key={report ? "found" : "searching"}
            t={t}
            report={report}
            print={print}
            onDone={onSeen}
          />
        )}
        {state.status === "done" && seen && (
          <Result
            t={t}
            report={state.report}
            marker={state.marker}
            example={state.example}
            onChange={change}
            onAnother={another}
            toast={toast}
          />
        )}
        {state.status === "failed" && (
          <section
            role="alert"
            className="rise mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-12"
          >
            <h2 className="text-3xl font-extrabold text-destructive">
              {t.problems[state.problem].title}
            </h2>
            <p className="mt-3 mb-6 max-w-[44ch]">
              {fill(t.problems[state.problem].text, { file: state.name })}
            </p>
            <button
              type="button"
              autoFocus
              className={toolButton("default")}
              onClick={reset}
            >
              {t.retry}
            </button>
          </section>
        )}
        {idle && !guiding && <Briefing t={t} />}
      </main>
      {idle && !guiding && <Signature t={t} language={language} />}

      <input
        ref={file}
        type="file"
        hidden
        onChange={(e) => {
          const chosen = e.target.files?.[0]
          if (chosen) startFile(chosen)
          e.target.value = ""
        }}
      />
      <TrustDialog t={t} open={trust} onOpenChange={setTrust} />
      <Toast
        message={message}
        held={held}
        hold={hold}
        undoLabel={t.undo}
        closeLabel={t.close}
        dismiss={dismiss}
      />
      {dragging && <DropTarget label={t.drop} />}
    </ThemeProvider>
  )
}
