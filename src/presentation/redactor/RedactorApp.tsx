import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  HTML_LANG,
  type Language,
  localizedPath,
} from "@/domain/value-objects/Language"
import { rememberLanguage } from "@/presentation/utils/rememberLanguage"
import { ThemeProvider } from "@/presentation/contexts/ThemeContext"
import { toolButton } from "./buttons"
import { Briefing } from "./components/Briefing"
import { Devouring } from "./components/Devouring"
import { Differentials } from "./components/Differentials"
import { Header } from "./components/Header"
import { Hero } from "./components/Hero"
import { Result } from "./components/Result"
import { Signature } from "./components/Signature"
import { Toast } from "./components/Toast"
import { TrustDialog } from "./components/TrustDialog"
import { Well } from "./components/Well"
import { exampleLog } from "./examples"
import { DICTIONARIES, fill } from "./i18n"
import { useOffline } from "./offline/useOffline"
import { useCleaner } from "./useCleaner"
import { useToast } from "./useToast"
import type { Well as WellHandle } from "./well/mountWell"

const sizeLabel = (n: number) =>
  n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`

export function RedactorApp({
  initialLanguage,
}: {
  initialLanguage: Language
}) {
  const [language, setLanguage] = useState(initialLanguage)
  const t = DICTIONARIES[language]
  const { state, clean, read, change, reset, restore } = useCleaner()
  const { message, held, hold, toast, dismiss } = useToast()
  const [trust, setTrust] = useState(false)
  const ready = useCallback(() => toast(t.toastOfflineReady), [toast, t])
  const { offline, installable, ios, install } = useOffline(ready)
  const [terms, setTerms] = useState("")
  const [dragging, setDragging] = useState(false)
  /** The result waits while its secrets are being eaten. */
  const [revealed, setRevealed] = useState<string | null>(null)
  const well = useRef<WellHandle | null>(null)

  /** The show is for the first time; after it, a result comes at once. */
  const [seen, setSeen] = useState(false)

  const source = state.status === "done" ? state.source : null
  const result = state.status === "done" && (seen || revealed === source?.text)
  const onDone = useCallback(() => {
    setRevealed(source?.text ?? null)
    setSeen(true)
  }, [source])

  /** Offers the way back to the result that is about to leave the screen. */
  const keepWayBack = useCallback(
    (message: string) => {
      if (state.status !== "done") return
      toast(message, () => {
        setRevealed(state.source.text)
        restore(state)
      })
    },
    [state, restore, toast]
  )

  const start = useCallback(
    (text: string, name: string) => {
      keepWayBack(t.toastReplaced)
      setRevealed(null)
      void clean(text, name, terms)
    },
    [clean, terms, keepWayBack, t]
  )
  const startFile = useCallback(
    (file: File) => {
      keepWayBack(t.toastReplaced)
      setRevealed(null)
      void read(file, terms)
    },
    [read, terms, keepWayBack, t]
  )
  const restart = () => {
    keepWayBack(t.toastCleared)
    setRevealed(null)
    reset()
  }

  /** In place: a reload would lose the text that was pasted. */
  function choose(next: Language) {
    setLanguage(next)
    rememberLanguage(next)
    window.history.replaceState(
      null,
      "",
      localizedPath(next, "/limpa-log") + window.location.search
    )
  }

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[language]
    document.title = DICTIONARIES[language].seoTitle
  }, [language])

  const found = state.status === "done" ? state.redaction : null
  // The same object until something changes: the show must not start over.
  const named = useMemo(
    () => found?.named(t.markers) ?? null,
    [found, t.markers]
  )

  // Pasting anywhere cleans. The text never passes through the field: ten
  // megabytes in a textarea would freeze the tab.
  const idle = state.status === "idle"
  const waiting = idle || state.status === "failed" || result
  useEffect(() => {
    if (!waiting) return
    const onPaste = (event: ClipboardEvent) => {
      // A field or a dialog on the result takes its own paste.
      const target = event.target as Element
      if (!idle && target.closest?.("input, textarea, [role=dialog]")) return
      const file = event.clipboardData?.files[0]
      const text = event.clipboardData?.getData("text") ?? ""
      if (!file && !text) return
      event.preventDefault()
      if (file) startFile(file)
      else start(text, "log.txt")
    }
    window.addEventListener("paste", onPaste)
    return () => window.removeEventListener("paste", onPaste)
  }, [waiting, idle, start, startFile])

  useEffect(() => {
    let depth = 0
    const enter = (e: DragEvent) => {
      e.preventDefault()
      depth++
      setDragging(true)
    }
    const leave = () => {
      if (--depth <= 0) setDragging(false)
    }
    const over = (e: DragEvent) => e.preventDefault()
    const drop = (e: DragEvent) => {
      e.preventDefault()
      depth = 0
      setDragging(false)
      const file = e.dataTransfer?.files[0]
      const text = e.dataTransfer?.getData("text")
      if (file) startFile(file)
      else if (text) start(text, "log.txt")
    }
    const events = { dragenter: enter, dragleave: leave, dragover: over, drop }
    for (const [name, handler] of Object.entries(events)) {
      window.addEventListener(name, handler as EventListener)
    }
    return () => {
      for (const [name, handler] of Object.entries(events)) {
        window.removeEventListener(name, handler as EventListener)
      }
    }
  }, [start, startFile])

  const working =
    state.status === "working" || (state.status === "done" && !result)
  const problem =
    state.status === "failed" ? t.problems[state.problem] : undefined

  return (
    <ThemeProvider>
      <div
        aria-hidden
        className="backdrop-grid pointer-events-none fixed inset-0"
      />
      <Well handle={well} />
      <Header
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
        {result && named && state.status === "done" ? (
          <Result
            t={t}
            redaction={named}
            name={state.source.name}
            took={state.took}
            decoded={state.decoded}
            terms={terms}
            onTerms={(next) => {
              setTerms(next)
              setRevealed(state.source.text)
              void clean(state.source.text, state.source.name, next, named)
            }}
            onText={start}
            onChange={change}
            onReset={restart}
            toast={toast}
          />
        ) : (
          <section className="mx-auto flex max-w-7xl flex-col px-4 pb-6 sm:px-6 lg:grid lg:min-h-[min(calc(100dvh-3.8125rem),760px)] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-8 lg:px-12 lg:py-6">
            <div
              aria-hidden
              data-well-anchor
              className="h-32 shrink-0 lg:col-start-2 lg:row-start-1 lg:h-full lg:min-h-[420px] [@media(max-height:600px)_and_(max-width:1023px)]:h-16"
            />
            {idle && (
              <Hero
                t={t}
                onText={start}
                onFile={startFile}
                onExample={() => start(exampleLog(), "example.log")}
                onTrust={() => setTrust(true)}
                onNoClipboard={() => toast(t.toastNoPaste)}
              />
            )}
            {working && (
              <Devouring
                // A new document starts its own show.
                key={named ? "found" : "searching"}
                t={t}
                redaction={named}
                name={
                  source?.name ??
                  (state.status === "working" ? state.source.name : "")
                }
                well={well}
                onDone={onDone}
              />
            )}
            {problem && state.status === "failed" && (
              <div role="alert" className="rise lg:col-start-1 lg:row-start-1">
                <h2 className="text-3xl font-extrabold text-destructive">
                  {problem.title}
                </h2>
                <p className="mt-3 mb-6 max-w-[44ch]">
                  {fill(problem.text, {
                    size: sizeLabel(state.size),
                    file: state.name,
                  })}
                </p>
                <button
                  type="button"
                  autoFocus
                  className={toolButton("default")}
                  onClick={restart}
                >
                  {t.retry}
                </button>
              </div>
            )}
          </section>
        )}
        {idle && (
          <>
            <Briefing t={t} />
            <Differentials t={t} />
          </>
        )}
      </main>
      <Signature t={t} language={language} />

      <TrustDialog t={t} open={trust} onOpenChange={setTrust} />
      <Toast
        message={message}
        held={held}
        hold={hold}
        undoLabel={t.undo}
        closeLabel={t.close}
        dismiss={dismiss}
      />
      {dragging && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-bg/85"
        >
          <div className="rise grid aspect-square w-[min(80vw,26rem)] animate-pulse place-items-center rounded-full border-2 border-dashed border-accent text-center font-display text-3xl font-extrabold text-accent shadow-[0_0_80px_color-mix(in_srgb,var(--accent)_35%,transparent),inset_0_0_80px_color-mix(in_srgb,var(--accent)_20%,transparent)]">
            {t.drop}
          </div>
        </div>
      )}
    </ThemeProvider>
  )
}
