import { type FormEvent, useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowUUpLeftIcon,
  CheckIcon,
  ClipboardTextIcon,
  CopyIcon,
  DownloadSimpleIcon,
  EyeSlashIcon,
  PlusIcon,
} from "@phosphor-icons/react"
import { Lines } from "@/domain/redaction/lines"
import type { Redaction } from "@/domain/redaction/redaction"
import { cn } from "@/lib/utils"
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/presentation/components/ui/shadcn/tabs"
import { Toggle } from "@/presentation/components/ui/shadcn/toggle"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import { toolButton } from "../buttons"
import { download } from "../download"
import { fill, type Dictionary } from "../i18n"
import { Findings } from "./Findings"
import { LogViewer, type ViewerHandle } from "./LogViewer"
import { RestoreDialog } from "./RestoreDialog"
import { useSelectedTerm } from "./useSelectedTerm"

/** Counts up to `target` in a little over half a second. */
function useCountUp(target: number, animate: boolean) {
  const [shown, setShown] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    if (!animate) return
    const start = performance.now()
    const begin = from.current
    let frame = requestAnimationFrame(function step(now) {
      const k = Math.min(1, Math.max(0, (now - start) / 600))
      from.current = Math.round(begin + (target - begin) * (1 - (1 - k) ** 3))
      setShown(from.current)
      if (k < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [target, animate])
  return animate ? shown : target
}

/** The shortcut, where there is a keyboard to press it. */
const Key = ({ children }: { children: string }) => (
  <kbd
    aria-hidden
    className="hidden rounded border border-current/30 px-1.5 text-[10px] opacity-70 lg:inline"
  >
    {children}
  </kbd>
)

interface ResultProps {
  t: Dictionary
  redaction: Redaction
  name: string
  took: number
  decoded: number
  terms: string
  onTerms: (terms: string) => void
  onChange: (redaction: Redaction) => void
  onReset: () => void
  /** Another log, straight from the result. */
  onText: (text: string, name: string) => void
  toast: (text: string, undo?: () => void) => void
}

export function Result(props: ResultProps) {
  const { t, redaction, name, took, decoded, toast, onChange } = props
  const animate = useMotionPolicy()?.animate ?? false
  const [tab, setTab] = useState("text")
  const [terms, setTerms] = useState(props.terms)
  const [hiding, setHiding] = useState(props.terms !== "")
  const [restoring, setRestoring] = useState(false)
  const [reply, setReply] = useState("")
  const text = useRef<HTMLDivElement>(null)
  const picked = useSelectedTerm(text)
  const viewer = useRef<ViewerHandle>(null)
  const headline = useRef<HTMLHeadingElement>(null)
  const cursor = useRef(-1)
  /** The latest, for actions that run after it changed: undo, shortcuts. */
  const latest = useRef(redaction)

  useEffect(() => {
    latest.current = redaction
  }, [redaction])

  const { replaced, toCheck, entries, categories, lines, base64 } = useMemo(
    () => ({
      ...redaction.totals(),
      entries: redaction.entries(),
      categories: redaction.categories(),
      lines: new Lines(redaction.source).count,
      base64: /"encoding"\s*:\s*"base64"/.test(redaction.source),
    }),
    [redaction]
  )
  const count = useCountUp(replaced, animate)

  useEffect(() => {
    headline.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  function toggle(value: string) {
    const before = latest.current
    const next = before.toggleValue(value)
    const kept = next.spans.some((s) => s.value === value && !s.marker)
    latest.current = next
    onChange(next)
    // Easy to tap by mistake: keeping something can always be undone.
    toast(
      kept ? t.toastKept : t.toastSwapped,
      kept ? () => toggle(value) : undefined
    )
  }

  /** What was last copied: a later choice makes the clipboard stale. */
  const [copied, setCopied] = useState<{ of: Redaction; times: number }>()
  const fresh = copied?.of === redaction

  async function copy() {
    try {
      const redaction = latest.current
      await navigator.clipboard.writeText(redaction.output())
      setCopied((last) => ({ of: redaction, times: (last?.times ?? 0) + 1 }))
      toast(t.toastCopied)
    } catch {
      toast(t.toastNoCopy)
    }
  }

  const save = () => download(latest.current.output(), name)

  /** The clipboard when the browser allows it; otherwise an empty start. */
  async function pasteAnother() {
    try {
      const next = await navigator.clipboard.readText()
      if (next.trim()) return props.onText(next, "log.txt")
    } catch {
      // Not allowed: the start screen takes a paste.
    }
    props.onReset()
  }

  function hide(term: string) {
    const before = props.terms
    const next = before ? `${before}, ${term}` : term
    document.getSelection()?.removeAllRanges()
    setTerms(next)
    setHiding(true)
    props.onTerms(next)
    toast(t.toastHidden, () => {
      setTerms(before)
      props.onTerms(before)
    })
  }

  function go(step: number) {
    const total = redaction.spans.length
    if (!total) return
    cursor.current = (cursor.current + step + total) % total
    setTab("text")
    viewer.current?.show(cursor.current)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as Element).closest(
        "input, textarea, [role=menu], [role=dialog]"
      )
      if (typing || e.altKey) return
      const key = e.key.toLowerCase()
      if (e.ctrlKey || e.metaKey) {
        // With nothing selected, copy means the clean text.
        if (key === "c" && !document.getSelection()?.toString()) {
          e.preventDefault()
          void copy()
        }
        return
      }
      if (key === "v") void pasteAnother()
      if (key === "r") {
        e.preventDefault()
        setRestoring(true)
      }
      if (key === "escape") props.onReset()
      if (key === "c") void copy()
      if (key === "b") save()
      if (key === "n") go(1)
      if (key === "p") go(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  function apply(e: FormEvent) {
    e.preventDefault()
    props.onTerms(terms)
  }

  const headlineText =
    replaced === 0
      ? t.results.none
      : replaced === 1
        ? t.results.one
        : t.results.many

  return (
    <section className="mx-auto flex max-w-7xl flex-col gap-3 px-3 pt-4 pb-28 sm:px-6 lg:h-[calc(100dvh-3.8125rem)] lg:min-h-[640px] lg:pb-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div
          data-quiet
          className="flex max-w-[calc(100%-5rem)] min-w-0 items-center gap-3.5 lg:max-w-none"
        >
          <strong className="font-display text-5xl leading-none font-extrabold text-accent tabular-nums [text-shadow:0_0_32px_color-mix(in_srgb,var(--accent)_45%,transparent)] sm:text-6xl lg:text-8xl">
            {count}
          </strong>
          <div className="min-w-0">
            <h2
              ref={headline}
              tabIndex={-1}
              className="text-lg font-extrabold outline-none sm:text-xl lg:text-3xl"
            >
              {headlineText}
            </h2>
            <p className="text-xs break-words text-muted">
              {[
                name,
                fill(t.lines, {
                  n: lines.toLocaleString(),
                  ms: Math.max(1, Math.round(took)),
                }),
                toCheck ? fill(t.review, { n: toCheck }) : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
        <div
          aria-hidden
          data-well-anchor
          data-well-calm
          className="h-20 min-w-16 flex-1"
        />
        {/* On a phone the two that leave this screen sit beside the count. */}
        <div className="order-last flex w-full gap-2 lg:order-none lg:w-auto">
          {/* The main ones stay under the thumb. */}
          <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-border bg-bg/95 px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:static lg:border-0 lg:bg-transparent lg:p-0">
            <button
              type="button"
              className={toolButton("default", "relative flex-1 lg:flex-none")}
              onClick={() => void copy()}
            >
              {/* Its own element: remounting the button would lose the focus. */}
              {fresh && (
                <span
                  key={copied.times}
                  aria-hidden
                  className="burst absolute inset-0 rounded-[inherit]"
                />
              )}
              {fresh ? <CheckIcon size={18} /> : <CopyIcon size={18} />}
              {t.copy}
              <Key>C</Key>
            </button>
            <button
              type="button"
              className={toolButton("secondary", "px-3.5")}
              onClick={() => void pasteAnother()}
            >
              <ClipboardTextIcon size={18} />
              <span className="max-[420px]:sr-only">{t.pasteAnother}</span>
              <Key>V</Key>
            </button>
            <button
              type="button"
              className={toolButton("secondary", "px-3.5")}
              onClick={() => setRestoring(true)}
            >
              <ArrowUUpLeftIcon size={18} />
              <span className="max-sm:sr-only">{t.restore}</span>
              <Key>R</Key>
            </button>
          </div>
          <button
            type="button"
            className={toolButton("ghost", "flex-1 px-3.5 lg:flex-none")}
            onClick={save}
          >
            <DownloadSimpleIcon size={18} />
            {t.download}
          </button>
          <button
            type="button"
            className={toolButton("ghost", "flex-1 px-3.5 lg:flex-none")}
            onClick={props.onReset}
          >
            <PlusIcon size={18} />
            {t.again}
            <Key>Esc</Key>
          </button>
        </div>
      </div>

      <div className="stagger -mx-3 flex [scrollbar-width:none] gap-2 overflow-x-auto px-3 py-1 lg:mx-0 lg:flex-wrap lg:px-0.5">
        {categories.map(([category, n]) => (
          <Toggle
            key={category}
            pressed={!redaction.isOff(category)}
            onPressedChange={() => onChange(redaction.toggleCategory(category))}
          >
            <b className="text-fg">{n}</b> {t.categories[category]}
          </Toggle>
        ))}
        <button
          type="button"
          aria-expanded={hiding}
          onClick={() => setHiding(!hiding)}
          className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-border px-3.5 text-xs whitespace-nowrap text-muted hover:border-accent hover:text-accent"
        >
          <EyeSlashIcon size={14} aria-hidden />
          {t.hideWord}
        </button>
      </div>
      {hiding && (
        <form
          onSubmit={apply}
          className="grid max-w-xl grid-cols-[minmax(0,1fr)] gap-1.5 text-xs text-muted"
        >
          <label htmlFor="terms">{t.terms}</label>
          <div className="flex gap-2">
            <input
              id="terms"
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              placeholder={t.termsHint}
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="off"
              data-gramm="false"
              className="h-12 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-base text-fg placeholder:text-muted focus:border-accent"
            />
            <button type="submit" className={toolButton("secondary")}>
              {t.apply}
            </button>
          </div>
        </form>
      )}
      <p className="border-l-[3px] border-accent pl-2.5 text-xs text-muted">
        {t.caveat}
        {decoded > 0 && ` ${fill(t.decoded, { n: decoded })}`}
        {base64 && ` ${t.base64}`} {t.selectHint}
      </p>

      <Tabs value={tab} onValueChange={setTab} className="lg:hidden">
        <TabsList>
          <TabsTrigger value="text">{t.tabText}</TabsTrigger>
          <TabsTrigger value="findings">
            {t.findings} ({entries.length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="h-[56dvh] min-h-80 lg:grid lg:h-auto lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-3.5">
        <div
          ref={text}
          className={cn("h-full min-h-0", tab !== "text" && "max-lg:hidden")}
        >
          <LogViewer
            ref={viewer}
            t={t}
            redaction={redaction}
            onToggle={toggle}
          />
        </div>
        <div
          className={cn(
            "h-full min-h-0",
            tab !== "findings" && "max-lg:hidden"
          )}
        >
          <Findings
            t={t}
            entries={entries}
            isOff={(category) => redaction.isOff(category)}
            onGo={(index) => {
              cursor.current = index
              setTab("text")
              // The text has to be visible before it can scroll.
              setTimeout(() => viewer.current?.show(index))
            }}
            onToggle={toggle}
          />
        </div>
      </div>

      {picked && (
        <button
          type="button"
          // Keeps the selection alive until the click lands.
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => hide(picked)}
          className="rise fixed bottom-24 left-1/2 z-50 flex min-h-12 max-w-[calc(100vw-1.5rem)] -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-accent px-5 text-[13px] font-bold text-accent-fg shadow-2xl lg:bottom-6"
        >
          <EyeSlashIcon size={16} aria-hidden />
          <span className="truncate">
            {fill(t.hideSelection, { term: picked })}
          </span>
        </button>
      )}
      <RestoreDialog
        t={t}
        // The answer is about what was copied, even if choices changed since.
        redaction={copied?.of ?? redaction}
        reply={reply}
        onReply={setReply}
        open={restoring}
        onOpenChange={setRestoring}
        toast={toast}
      />
    </section>
  )
}
