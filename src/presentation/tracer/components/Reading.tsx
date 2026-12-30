import { type RefObject, useEffect, useMemo, useState } from "react"
import { groupOf, type Report } from "@/domain/trace/report"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import { toolButton } from "@/presentation/tool/buttons"
import type { Dictionary } from "../i18n"
import type { PrintHandle } from "../print/mountPrint"
import { Stage } from "./Stage"

/** However many destinations there are, the show takes this long. */
const LASTS = 2000
const SLOWEST = 90
const ON_SCREEN = 7

interface ReadingProps {
  t: Dictionary
  report: Report | null
  print: RefObject<PrintHandle | null>
  onDone: () => void
}

/** The destinations go by, and who received the marker lights the print. */
export function Reading({ t, report, print, onDone }: ReadingProps) {
  const animate = useMotionPolicy()?.animate ?? false
  const [count, setCount] = useState(0)

  /** By name, so that who received it does not come first. */
  const list = useMemo(
    () =>
      report?.destinations.toSorted((a, b) => a.host.localeCompare(b.host)) ??
      [],
    [report]
  )

  useEffect(() => {
    const handle = print.current
    handle?.fill(0)
    return () => handle?.fill(1)
  }, [print])

  useEffect(() => {
    if (!report) return
    if (!animate) return onDone()
    const last = count >= list.length
    const wait = last ? 600 : Math.min(SLOWEST, LASTS / list.length)
    const timer = setTimeout(() => {
      if (last) return onDone()
      // A long list passes several at a time: timers have a floor.
      const next = Math.min(
        list.length,
        count + Math.max(1, Math.round((list.length * 16) / LASTS))
      )
      const passed = list.slice(count, next)
      print.current?.fill(next / list.length)
      if (passed.some((one) => groupOf(one) === "received")) {
        print.current?.pulse()
      }
      setCount(next)
    }, wait)
    return () => clearTimeout(timer)
  }, [report, animate, count, list, print, onDone])

  return (
    <Stage>
      <p className="flex items-center gap-3.5">
        <strong className="min-w-[1.2em] font-display text-7xl leading-none font-extrabold text-accent tabular-nums lg:text-9xl">
          {count}
        </strong>
        <span
          role="status"
          className="max-w-32 font-display text-lg leading-tight font-extrabold lg:max-w-48 lg:text-3xl"
        >
          {t.reading}
        </span>
      </p>
      <div className="working-bar my-3 h-[3px] max-w-xl overflow-hidden rounded-full bg-border" />
      <ul
        aria-hidden
        className="mb-4 flex h-44 max-w-xl flex-col justify-end overflow-hidden mask-[linear-gradient(transparent,#000_45%)] text-[13px] text-muted [@media(max-height:600px)]:h-20"
      >
        {list.slice(Math.max(0, count - ON_SCREEN), count).map((one) => {
          const group = groupOf(one)
          const received = group === "received"
          return (
            <li
              key={one.host}
              className={`flex h-6 shrink-0 justify-between gap-3 ${received ? "font-bold text-accent" : ""}`}
            >
              <span className="truncate">{one.host}</span>
              <span>
                {received
                  ? t.received
                  : group === "unread"
                    ? t.groups.unread
                    : t.read}
              </span>
            </li>
          )
        })}
      </ul>
      {report && (
        <button
          type="button"
          className={toolButton("ghost", "border-border")}
          onClick={onDone}
        >
          {t.skip}
        </button>
      )}
    </Stage>
  )
}
