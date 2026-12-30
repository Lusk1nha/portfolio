import type { Entry } from "@/domain/redaction/redaction"
import { cn } from "@/lib/utils"
import type { Dictionary } from "../i18n"

/** The list stays usable: nobody reads past a couple of hundred. */
const LIMIT = 200

/** Enough to recognise a value, not enough to leak it over a shoulder. */
const peek = (value: string) => {
  const line = value.split("\n")[0]
  return (
    line.slice(0, 4) + "•".repeat(Math.min(10, Math.max(0, line.length - 4)))
  )
}

interface FindingsProps {
  t: Dictionary
  entries: Entry[]
  isOff: (category: Entry["span"]["category"]) => boolean
  onGo: (index: number) => void
  onToggle: (value: string) => void
}

export function Findings(props: FindingsProps) {
  const { t, entries, isOff, onGo, onToggle } = props
  return (
    <ol className="h-full overflow-auto rounded-2xl border border-border bg-bg">
      {entries.slice(0, LIMIT).map(({ first, span, count }) => {
        const marker =
          span.marker ?? `${t.categories[span.category]} (${t.kept})`
        return (
          <li
            key={`${span.category}:${span.value}`}
            className={cn(
              "flex items-center gap-2 border-b border-border pr-3",
              !span.sure && "shadow-[inset_3px_0_0_var(--accent)]"
            )}
          >
            <button
              type="button"
              onClick={() => onGo(first)}
              className="flex min-h-14 min-w-0 flex-1 cursor-pointer flex-col items-start justify-center px-3.5 py-1.5 text-left hover:bg-surface"
            >
              <span
                className={cn(
                  "text-xs font-bold",
                  span.marker ? "text-accent" : "text-muted"
                )}
              >
                {marker}
              </span>
              <span className="text-[11px] whitespace-pre text-muted">
                {peek(span.value)}
                {count > 1 && `  ×${count}`}
              </span>
            </button>
            <button
              type="button"
              disabled={isOff(span.category)}
              aria-label={`${span.marker ? t.keep : t.swap} ${marker}`}
              onClick={() => onToggle(span.value)}
              className="min-h-10 shrink-0 cursor-pointer rounded-full border border-border bg-surface-2 px-3 text-[11px] font-medium transition-transform active:scale-95 disabled:opacity-40"
            >
              {span.marker ? t.keep : t.swap}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
