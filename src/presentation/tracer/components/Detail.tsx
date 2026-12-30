import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import type { Destination, Report } from "@/domain/trace/report"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import { fill, type Dictionary } from "../i18n"
import { stagesOf } from "../stages"
import { sendsLabel } from "../summary"
import { Scramble } from "./Scramble"

/** The disguise coming off by itself, once; a press on a stage takes over. */
function Peel({
  t,
  stages,
}: {
  t: Dictionary
  stages: ReturnType<typeof stagesOf>
}) {
  const animate = useMotionPolicy()?.animate ?? false
  const last = stages.length - 1
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false)
  const shown = animate || held ? at : last
  const stage = stages[shown]

  useEffect(() => {
    if (!animate || held || at === last) return
    const timer = setTimeout(() => setAt(at + 1), at ? 1600 : 2000)
    return () => clearTimeout(timer)
  }, [animate, held, at, last])

  return (
    <>
      <p
        className={cn(
          "flex min-h-24 items-center px-4 py-3.5 leading-relaxed font-semibold break-all lg:min-h-32",
          stage.bare
            ? "text-[clamp(14px,4.3vw,26px)] text-accent"
            : "text-sm text-muted lg:text-lg"
        )}
      >
        {/* One element for every stage, so the letters roll into the next. */}
        <span>
          <Scramble text={stage.value ?? t.notShown} />
        </span>
      </p>
      {last > 0 && (
        <div
          role="group"
          aria-label={t.stages}
          className="mx-3 flex max-w-2xl gap-1 overflow-x-auto rounded-xl border border-border bg-surface p-1"
        >
          {stages.map(({ label }, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === shown}
              onClick={() => {
                setHeld(true)
                setAt(i)
              }}
              className={cn(
                "min-h-11 flex-auto cursor-pointer rounded-lg px-1.5 text-xs whitespace-nowrap",
                i === shown
                  ? "bg-accent font-bold text-accent-fg"
                  : "text-muted hover:text-fg"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <p className="px-4 pt-3.5 text-[13px] lg:text-[15px]">{stage.text}</p>
    </>
  )
}

interface DetailProps {
  t: Dictionary
  found: Destination
  report: Report
  marker: string
  onOwn: () => void
}

export function Detail({ t, found, report, marker, onOwn }: DetailProps) {
  const [way, setWay] = useState(0)
  const { host, ways, unread, own } = found
  const chosen = ways[way]
  const saidOwn = report.saidOwn(host)

  return (
    <div className="pb-3.5">
      <h3 className="px-4 text-2xl font-extrabold break-all max-lg:hidden">
        {host}
      </h3>
      {ways.length > 1 && (
        <div
          role="group"
          aria-label={t.waysLabel}
          className="flex flex-wrap gap-2 px-4 pt-3.5"
        >
          {ways.map(({ place, sends }, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === way}
              onClick={() => setWay(i)}
              className={cn(
                "min-h-11 cursor-pointer rounded-full border px-3.5 text-xs",
                i === way
                  ? "border-accent text-accent"
                  : "border-border text-muted hover:text-fg"
              )}
            >
              {i + 1}. {t.places[place]}, {sendsLabel(sends, t)}
            </button>
          ))}
        </div>
      )}
      {chosen ? (
        <Peel key={way} t={t} stages={stagesOf(chosen, marker, t)} />
      ) : (
        <div className="grid gap-2 px-4 pt-3.5 text-[13px] lg:text-[15px]">
          {unread.length ? (
            unread.map((reason) => <p key={reason}>{t.unread[reason].text}</p>)
          ) : (
            <p>{t.cleanText}</p>
          )}
        </div>
      )}
      {chosen && unread.length > 0 && (
        <p className="px-4 pt-2 text-xs text-muted">{t.partly}</p>
      )}
      {report.site && (!own || saidOwn) && (
        <button
          type="button"
          onClick={onOwn}
          className="mt-1 ml-1 min-h-11 cursor-pointer px-3 text-xs text-muted underline underline-offset-4 hover:text-accent"
        >
          {fill(saidOwn ? t.notOwn : t.isOwn, { site: report.site })}
        </button>
      )}
    </div>
  )
}
