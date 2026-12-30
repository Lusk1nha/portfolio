import { useEffect, useEffectEvent, useRef, useState } from "react"
import {
  CaretRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadSimpleIcon,
  PlusIcon,
} from "@phosphor-icons/react"
import {
  GROUPS,
  type Destination,
  type Group,
  type Report,
} from "@/domain/trace/report"
import { cn } from "@/lib/utils"
import { toolButton } from "@/presentation/tool/buttons"
import { Key } from "@/presentation/tool/components/Key"
import { saveText } from "@/presentation/tool/saveText"
import { fill, whole, type Dictionary } from "../i18n"
import { noteOf, summary } from "../summary"
import { useWide } from "../useWide"
import { Detail } from "./Detail"
import { Dock } from "./Dock"

/** More than this is a wall: the rest is only counted. */
const LISTED = 60

interface ResultProps {
  t: Dictionary
  report: Report
  marker: string
  example: boolean
  onChange: (report: Report) => void
  onAnother: () => void
  toast: (text: string, undo?: () => void) => void
}

export function Result(props: ResultProps) {
  const { t, report, marker, example, onChange, onAnother, toast } = props
  const wide = useWide()
  const received = report.in("received").length
  const lost = report.in("unread").length
  const groups = GROUPS.filter(
    (one) => one === "received" || report.in(one).length
  )
  const [chosen, setGroup] = useState<Group>(received ? "received" : groups[1])
  // The last one may have left its group for another.
  const group = groups.includes(chosen) ? chosen : "received"
  const list = report.in(group)
  /** `null` is nothing open, which only a list with room inside can have. */
  const [picked, setPicked] = useState<string | null | undefined>()
  const open =
    list.find(({ host }) => host === picked) ??
    (picked === null && !wide ? undefined : list[0])
  const [copied, setCopied] = useState(false)
  const headline = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headline.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary(report, example, t))
      setCopied(true)
    } catch {
      toast(t.toastNoCopy)
    }
  }
  const save = () =>
    saveText(summary(report, example, t), `rastro-${report.site ?? "site"}.txt`)

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const busy = (e.target as Element).closest(
      "input, textarea, [role=menu], [role=dialog]"
    )
    if (busy || e.ctrlKey || e.metaKey || e.altKey) return
    const key = e.key.toLowerCase()
    if (key === "escape") onAnother()
    if (key === "c") void copy()
    if (key === "b") save()
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    window.addEventListener("keydown", listen)
    return () => window.removeEventListener("keydown", listen)
  }, [])

  const detail = (found: Destination) => (
    <Detail
      key={found.host}
      t={t}
      found={found}
      report={report}
      marker={marker}
      onOwn={() => {
        onChange(report.toggleOwn(found.host))
        toast(t.toastMoved, () => onChange(report))
      }}
    />
  )

  // What could not be read is always said, whatever else there is to say.
  const caveats = [
    lost > 0 && fill(lost === 1 ? t.lostOne : t.lost, { n: lost }),
    report.nowhere && fill(t.nowhere, { marker }),
  ].filter((caveat) => caveat !== false)
  if (!caveats.length) caveats.push(t.limits)

  return (
    <section className="mx-auto flex max-w-7xl flex-col gap-3 px-3 pt-3 pb-28 sm:px-6 lg:h-[calc(100dvh-3.8125rem)] lg:min-h-[33rem] lg:py-4">
      <div className="flex items-center gap-3">
        <strong className="font-display text-5xl leading-none font-extrabold text-accent tabular-nums [text-shadow:0_0_32px_color-mix(in_srgb,var(--accent)_45%,transparent)] lg:text-7xl">
          {received}
        </strong>
        <div className="min-w-0">
          <h2
            ref={headline}
            tabIndex={-1}
            className="text-base leading-tight font-extrabold outline-none! sm:text-xl lg:text-3xl"
          >
            {whole(received === 1 ? t.results.one : t.results.many)}
          </h2>
          <p className="text-xs break-words text-muted">
            {report.site}
            {report.destinations.length > 1 && (
              <span className="max-sm:hidden">
                {" · "}
                {fill(t.destinations, { n: report.destinations.length })}
              </span>
            )}
            {example && ` · ${t.exampleTag}`}
          </p>
        </div>
        <div
          aria-hidden
          data-print-anchor
          className="h-16 min-w-0 flex-1 max-[359px]:hidden lg:h-20"
        />
        <button
          type="button"
          className={toolButton(
            "secondary",
            "shrink-0 px-4 max-sm:px-3 max-sm:text-[13px]"
          )}
          onClick={onAnother}
        >
          <PlusIcon size={16} aria-hidden />
          <span className="max-[359px]:sr-only">{t.another}</span>
          <Key>Esc</Key>
        </button>
      </div>

      <div
        role="group"
        aria-label={t.groupsLabel}
        className="-mx-3 flex [scrollbar-width:none] gap-2 overflow-x-auto px-3 py-0.5 sm:mx-0 sm:px-0.5"
      >
        {groups.map((one) => {
          const on = one === group
          return (
            <button
              key={one}
              type="button"
              aria-pressed={on}
              onClick={(e) => {
                setGroup(one)
                setPicked(undefined)
                e.currentTarget.scrollIntoView({
                  inline: "center",
                  block: "nearest",
                })
              }}
              className={cn(
                "flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs whitespace-nowrap active:scale-95",
                on
                  ? "border-accent bg-accent font-bold text-accent-fg"
                  : "border-border bg-surface hover:border-accent"
              )}
            >
              {t.groups[one]}
              <b className={on ? "" : "text-accent"}>{report.in(one).length}</b>
            </button>
          )
        })}
      </div>
      <div className="grid gap-1 border-l-[3px] border-accent pl-2.5 text-xs text-pretty text-muted">
        {caveats.map((caveat) => (
          <p key={caveat} className="[overflow-wrap:anywhere]">
            {caveat}
          </p>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {wide && (
          <div className="flex min-h-0 flex-col justify-center overflow-y-auto bg-bg px-4 py-6">
            {open ? detail(open) : <Nobody t={t} />}
          </div>
        )}
        {!list.length && !wide && <Nobody t={t} />}
        <ul className="divide-y divide-border lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-border">
          {list.slice(0, LISTED).map((found) => {
            const on = found === open
            return (
              <li key={found.host}>
                <button
                  type="button"
                  aria-expanded={wide ? undefined : on}
                  aria-current={wide && on ? "true" : undefined}
                  onClick={() => setPicked(on && !wide ? null : found.host)}
                  className={cn(
                    "flex min-h-15 w-full cursor-pointer items-center gap-2.5 border-l-[3px] px-3.5 py-2 text-left hover:bg-surface-2",
                    on ? "border-accent" : "border-transparent"
                  )}
                >
                  <span className="min-w-0">
                    <b className="block text-sm font-semibold break-all">
                      {found.host}
                    </b>
                    <span className="block text-xs text-muted">
                      {noteOf(found, t)}
                    </span>
                  </span>
                  <CaretRightIcon
                    size={16}
                    aria-hidden
                    className={cn(
                      "ml-auto shrink-0 transition-transform lg:hidden",
                      on ? "rotate-90 text-accent" : "text-muted"
                    )}
                  />
                </button>
                {on && !wide && (
                  <div className="border-t border-border bg-bg">
                    {detail(found)}
                  </div>
                )}
              </li>
            )
          })}
          {list.length > LISTED && (
            <li className="px-4 py-3 text-xs text-muted">
              {fill(t.andMore, { n: list.length - LISTED })}
            </li>
          )}
        </ul>
      </div>

      <Dock hint={copied ? t.copied : t.fair} done={copied}>
        <button
          type="button"
          className={toolButton("default", "relative flex-1 lg:min-w-64")}
          onClick={() => void copy()}
        >
          {copied ? (
            <CheckIcon size={18} aria-hidden />
          ) : (
            <CopyIcon size={18} aria-hidden />
          )}
          {t.copySummary}
          <Key>C</Key>
        </button>
        <button
          type="button"
          aria-label={t.download}
          title={t.download}
          className={toolButton(
            "ghost",
            "w-12 shrink-0 border-border px-0 lg:w-auto lg:px-5"
          )}
          onClick={save}
        >
          <DownloadSimpleIcon size={18} aria-hidden />
          <span className="max-lg:hidden">{t.download}</span>
          <Key>B</Key>
        </button>
      </Dock>
    </section>
  )
}

const Nobody = ({ t }: { t: Dictionary }) => (
  <p className="px-4 py-6 text-sm lg:text-lg">{t.nobody}</p>
)
