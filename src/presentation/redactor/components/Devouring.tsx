import { type RefObject, useEffect, useState } from "react"
import { Lines } from "@/domain/redaction/lines"
import type { Redaction, Span } from "@/domain/redaction/redaction"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import { toolButton } from "@/presentation/tool/buttons"
import type { Dictionary } from "../i18n"
import type { Well } from "../well/mountWell"

/** Lines shown on stage; the rest is counted at once. */
const ON_STAGE = 7

interface Piece {
  text: string
  span?: Span
  at?: number
}

/** The first lines that had something, cut around each finding. */
function stage(redaction: Redaction) {
  const { source, spans } = redaction
  const lines = new Lines(source)
  const rows = [...new Set(spans.map((s) => lines.lineOf(s.start)))]
  let at = 0
  return rows.slice(0, ON_STAGE).map((n) => {
    const [from, to] = lines.range(n)
    const pieces: Piece[] = []
    let done = from
    for (
      let i = Lines.firstAfter(spans, from);
      i < spans.length && spans[i].start < to;
      i++
    ) {
      const span = spans[i]
      const start = Math.max(span.start, from)
      const end = Math.min(span.end, to)
      pieces.push({ text: source.slice(done, start) })
      pieces.push({ text: source.slice(start, end), span, at: at++ })
      done = end
    }
    pieces.push({ text: source.slice(done, to) })
    // What matters here is around the secret, not the date.
    pieces[0].text = pieces[0].text.replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z /, "")
    return { n, pieces }
  })
}

interface DevouringProps {
  t: Dictionary
  redaction: Redaction | null
  name: string
  well: RefObject<Well | null>
  onDone: () => void
}

/** Secrets leave their own lines as dust, one by one, and feed the hole. */
export function Devouring(props: DevouringProps) {
  const { t, redaction, name, well, onDone } = props
  const animate = useMotionPolicy()?.animate ?? false
  const [rows] = useState(() => (redaction ? stage(redaction) : []))
  const [gone, setGone] = useState(0)
  const onStage = rows.reduce(
    (n, row) => n + row.pieces.filter((p) => p.span).length,
    0
  )
  const eaten = new Set(
    rows
      .flatMap((row) => row.pieces)
      .filter((p) => p.span && p.at! < gone)
      .map((p) => p.span!.marker)
  ).size

  useEffect(() => {
    if (!redaction) return
    if (!animate) return onDone()
    if (gone > onStage) return
    const last = gone === onStage
    const wait = gone === 0 ? 250 : last ? 550 : Math.min(90, 850 / onStage)
    const timer = setTimeout(() => {
      if (last) return onDone()
      const el = document.querySelector(`[data-secret="${gone}"]`)
      if (el) {
        const grains = window.innerWidth < 600 ? 120 : 220
        well.current?.burst(el.getBoundingClientRect(), grains)
      }
      if (gone === onStage - 1) well.current?.feed()
      setGone(gone + 1)
    }, wait)
    return () => clearTimeout(timer)
  }, [redaction, animate, gone, onStage, onDone, well])

  const total = redaction?.totals().replaced
  const shown = redaction && gone >= onStage ? total : eaten

  return (
    <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:max-w-2xl">
      <p data-quiet className="flex items-baseline gap-3">
        <strong className="font-display text-7xl leading-none font-extrabold text-accent tabular-nums">
          {shown ?? 0}
        </strong>
        <span role="status" className="font-display text-xl font-extrabold">
          {total === 0 ? t.nothing : t.cleaning}
        </span>
      </p>
      <div className="working-bar my-3 h-[3px] overflow-hidden rounded-full bg-border" />
      <p className="text-xs text-muted">{name}</p>
      <div
        aria-hidden
        data-quiet
        className="my-4 text-xs leading-[2.1] text-muted"
      >
        {rows.map(({ n, pieces }, row) => (
          <div
            key={n}
            className="rise truncate whitespace-pre"
            style={{ animationDelay: `${row * 30}ms` }}
          >
            {pieces.map((piece, i) => {
              if (!piece.span) return piece.text
              const swapped = piece.at! < gone && piece.span.marker
              return (
                <b
                  key={i}
                  data-secret={piece.at}
                  className={
                    swapped
                      ? "swapped rounded-sm bg-accent/15 text-accent"
                      : "rounded-sm bg-destructive/15 text-destructive"
                  }
                >
                  {swapped ? piece.span.marker : piece.text}
                </b>
              )
            })}
          </div>
        ))}
      </div>
      {redaction && (
        <button type="button" className={toolButton("ghost")} onClick={onDone}>
          {t.skip}
        </button>
      )}
    </div>
  )
}
