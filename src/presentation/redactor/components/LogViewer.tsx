import {
  type Ref,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react"
import { Lines } from "@/domain/redaction/lines"
import type { Redaction, Span } from "@/domain/redaction/redaction"
import { cn } from "@/lib/utils"
import { Slider } from "@/presentation/components/ui/shadcn/slider"
import type { Dictionary } from "../i18n"

/** Past this many lines: no wrapping, and only what is in view is drawn. */
const BIG = 1200
const LINE = 24

export interface ViewerHandle {
  /** Brings a finding into view and focuses it. */
  show(index: number): void
}

/** While comparing, a marker is as wide as what it replaced. */
const fit = (marker: string, width: number) =>
  width <= marker.length
    ? marker.slice(0, width - 1) + "…"
    : marker + "░".repeat(width - marker.length)

interface LogViewerProps {
  t: Dictionary
  redaction: Redaction
  onToggle: (value: string) => void
  ref?: Ref<ViewerHandle>
}

export function LogViewer({ t, redaction, onToggle, ref }: LogViewerProps) {
  const { source, spans } = redaction
  const lines = useMemo(() => new Lines(source), [source])
  const big = lines.count > BIG
  const [split, setSplit] = useState(0)
  const [top, setTop] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)
  const comparing = split > 0.5

  const view = big ? Math.max(0, Math.floor(top / LINE) - 10) : 0
  // Enough for the tallest screens.
  const rows = big ? Math.min(lines.count - view, 120) : lines.count

  useImperativeHandle(
    ref,
    () => ({
      show(index) {
        const box = scroller.current
        if (!box) return
        const line = lines.lineOf(spans[index].start)
        const row = box.querySelector<HTMLElement>(`[data-line="${line}"]`)
        const y = big ? line * LINE : (row?.offsetTop ?? 0)
        box.scrollTo({ top: Math.max(0, y - box.clientHeight / 2) })
        // A big file draws the line only after it scrolled there.
        setTimeout(() => {
          box
            .querySelector<HTMLElement>(`[data-span="${index}"]`)
            ?.focus({ preventScroll: true })
        }, 60)
      },
    }),
    [big, lines, spans]
  )

  const piece = useCallback(
    (span: Span, index: number, raw: string, from: number, before: boolean) => {
      const check = !span.sure && "outline-dashed outline-1 outline-accent"
      if (!span.marker) {
        return (
          <button
            key={index}
            type="button"
            tabIndex={-1}
            data-span={index}
            title={t.swap}
            onClick={() => onToggle(span.value)}
            className="cursor-pointer text-left underline decoration-muted decoration-dotted underline-offset-4"
          >
            {raw}
          </button>
        )
      }
      if (before) {
        return (
          <span
            key={index}
            className="rounded-sm bg-destructive/20 text-destructive"
          >
            {raw}
          </span>
        )
      }
      // A secret over several lines shows its marker once.
      const marker = span.start < from ? "" : span.marker
      return (
        <button
          key={index}
          type="button"
          tabIndex={-1}
          data-span={index}
          title={t.keep}
          onClick={() => onToggle(span.value)}
          className={cn(
            "cursor-pointer rounded-sm bg-accent/15 text-left font-bold text-accent shadow-[0_0_0_1px_color-mix(in_srgb,var(--accent)_35%,transparent)] transition-colors hover:bg-accent hover:text-accent-fg",
            check && ["shadow-none", check]
          )}
        >
          {comparing ? fit(marker || "░", raw.length) : marker || "⋮"}
        </button>
      )
    },
    [comparing, onToggle, t]
  )

  function row(n: number, before: boolean) {
    const [from, to] = lines.range(n)
    const out: React.ReactNode[] = []
    let at = from
    for (
      let i = Lines.firstAfter(spans, from);
      i < spans.length && spans[i].start < to;
      i++
    ) {
      const start = Math.max(spans[i].start, from)
      const end = Math.min(spans[i].end, to)
      out.push(source.slice(at, start))
      out.push(piece(spans[i], i, source.slice(start, end), from, before))
      at = end
    }
    out.push(source.slice(at, to))
    return (
      <div
        key={n}
        data-line={n}
        className={cn("flex min-h-6", !big && n < 30 && "cascade")}
        style={big ? undefined : { animationDelay: `${n * 18}ms` }}
      >
        <i className="w-8 shrink-0 pr-2 text-right text-muted not-italic select-none lg:w-13">
          {n + 1}
        </i>
        <span className="min-w-0 flex-1 pr-3">
          {out.length > 1 || to > from ? out : " "}
        </span>
      </div>
    )
  }

  const layer = (before: boolean) => (
    <div
      aria-hidden={before || undefined}
      className={cn(
        "py-2.5 text-xs leading-6 lg:text-[13px]",
        big
          ? "w-max min-w-full whitespace-pre"
          : "wrap-anywhere whitespace-pre-wrap",
        before && "absolute inset-x-0 top-0"
      )}
      style={{
        clipPath: before
          ? `inset(0 ${100 - split}% 0 0)`
          : `inset(0 0 0 ${split}%)`,
        transform: big ? `translateY(${view * LINE}px)` : undefined,
      }}
    >
      {Array.from({ length: rows }, (_, i) => row(view + i, before))}
    </div>
  )

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-bg">
      <div className="flex min-h-12 items-center gap-3 border-b border-border px-3.5 text-xs">
        <span className="text-destructive">{t.before}</span>
        <Slider
          aria-label={t.compare}
          value={[split]}
          onValueChange={([value]) => setSplit(value)}
          className="flex-1"
        />
        <span className="text-accent">{t.after}</span>
      </div>
      <div
        ref={scroller}
        tabIndex={0}
        aria-label={t.tabText}
        onScroll={(e) => big && setTop(e.currentTarget.scrollTop)}
        className="flex-1 overflow-auto overscroll-contain"
      >
        <div
          className="relative min-h-full"
          style={big ? { height: lines.count * LINE + 24 } : undefined}
        >
          {layer(false)}
          {comparing && layer(true)}
          {comparing && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 w-px bg-accent shadow-[0_0_16px_2px_var(--accent)]"
              style={{ left: `${split}%` }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
