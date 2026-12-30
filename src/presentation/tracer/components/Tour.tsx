import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { DownloadSimpleIcon, FileIcon } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import type { Dictionary } from "../i18n"

type Spot = "keys" | "network" | "keep" | "address" | "field" | "export"

/** What the small browser shows at one moment. */
interface Scene {
  spot: Spot | null
  open: boolean
  kept: boolean
  address: string
  typed: string
  rows: number
  saved: boolean
}

const SITE = "loja.example"
const ROWS = [
  [SITE, "12 kB"],
  ["fontes.example", "38 kB"],
  ["imagens.example", "90 kB"],
  ["mapa.example", "4 kB"],
  ["anuncios.example", "1 kB"],
  ["fotos.example", "1 kB"],
]
/** From here on, they are who received what was typed. */
const LEAKS = 4

const START: Scene = {
  spot: null,
  open: false,
  kept: false,
  address: "",
  typed: "",
  rows: 0,
  saved: false,
}

/** Each step as a short film: when, and what changes then. */
function film(step: number, marker: string): [number, Partial<Scene>][] {
  const type = (
    key: "address" | "typed",
    text: string,
    from: number,
    ms: number
  ) =>
    Array.from(text, (_, i): [number, Partial<Scene>] => [
      from + i * ms,
      { [key]: text.slice(0, i + 1) },
    ])
  const opened = { open: true }
  const kept = { ...opened, kept: true }
  const loaded = { ...kept, address: SITE, rows: LEAKS }
  switch (step) {
    case 0:
      return [
        [500, { spot: "keys" }],
        [1700, { spot: null, open: true }],
      ]
    case 1:
      return [
        [0, opened],
        [600, { spot: "network" }],
        [1700, { spot: "keep" }],
        [2400, { kept: true }],
      ]
    case 2:
      return [
        [0, kept],
        [400, { spot: "address" }],
        ...type("address", SITE, 800, 70),
        ...[1, 2, 3, 4].map((rows): [number, Partial<Scene>] => [
          1700 + rows * 260,
          { rows, spot: null },
        ]),
      ]
    case 3:
      return [
        [0, loaded],
        [400, { spot: "field" }],
        ...type("typed", marker, 900, 45),
        [2900, { spot: null, rows: 5 }],
        [3300, { rows: 6 }],
      ]
    default:
      return [
        [0, { ...loaded, typed: marker, rows: 6 }],
        [500, { spot: "export" }],
        [1900, { spot: null, saved: true }],
      ]
  }
}

interface TourProps {
  t: Dictionary
  step: number
  marker: string
  tools: string
}

/** A small Chrome that does each step by itself. The words are Chrome's own. */
export function Tour(props: TourProps) {
  // A new step starts from the beginning.
  return <Film key={props.step} {...props} />
}

function Film({ t, step, marker, tools }: TourProps) {
  const animate = useMotionPolicy()?.animate ?? false
  const [scene, setScene] = useState(START)
  const frame = useRef<HTMLDivElement>(null)
  const light = useRef<HTMLDivElement>(null)
  const { chrome } = t
  const loaded = scene.rows > 0

  useEffect(() => {
    const cuts = film(step, marker)
    // Without motion, only how it ends.
    const timers = (
      animate
        ? cuts
        : [[0, Object.assign({}, ...cuts.map(([, change]) => change))] as const]
    ).map(([when, change]) =>
      setTimeout(() => setScene((now) => ({ ...now, ...change })), when)
    )
    return () => timers.forEach(clearTimeout)
  }, [step, marker, animate])

  useLayoutEffect(() => {
    const target =
      scene.spot && frame.current!.querySelector(`[data-spot="${scene.spot}"]`)
    const style = light.current!.style
    if (!target) {
      style.opacity = "0"
      return
    }
    const inside = target.getBoundingClientRect()
    const around = frame.current!.getBoundingClientRect()
    const room = 6
    style.opacity = "1"
    style.left = `${inside.left - around.left - room}px`
    style.top = `${inside.top - around.top - room}px`
    style.width = `${inside.width + room * 2}px`
    style.height = `${inside.height + room * 2}px`
  }, [scene.spot])

  const block = "rounded-md bg-surface-2"
  return (
    <div
      ref={frame}
      aria-hidden
      data-open={scene.open || undefined}
      className="relative flex max-h-[37.5rem] min-h-60 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-surface text-[11px] select-none lg:text-[13px]"
    >
      <div className="flex h-7 shrink-0 items-center gap-1.5 bg-surface-2 px-2.5 text-muted">
        {[0, 1, 2].map((i) => (
          <i key={i} className="size-2 rounded-full bg-border" />
        ))}
        <span className="ml-2">{chrome.tab}</span>
      </div>
      <div className="border-b border-border px-2.5 py-1.5">
        <div
          data-spot="address"
          className="h-6 rounded-full bg-surface-2 px-3 leading-6"
        >
          {scene.address}
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        {loaded && (
          <div className="rise grid grid-cols-[4rem_1fr] gap-2.5 p-3">
            <div className={cn(block, "h-12")} />
            <div className="grid content-start gap-1.5 pt-1">
              {["", "", "w-3/5"].map((width, i) => (
                <span key={i} className={cn(block, "h-2", width)} />
              ))}
            </div>
            <span className="col-span-2 text-muted">{chrome.news}</span>
            <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
              <div
                data-spot="field"
                className="h-7 truncate rounded-md border border-border px-2 leading-6.5"
              >
                {scene.typed}
              </div>
              <div
                className={cn(
                  "h-7 rounded-md border border-border px-2 leading-6.5",
                  step === 3 ? "text-destructive line-through" : "text-muted"
                )}
              >
                {chrome.send}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="tour-panel absolute inset-x-0 bottom-0 h-34 border-t border-border bg-bg lg:h-44">
        <div className="flex h-7 items-center gap-3.5 border-b border-border px-2.5 text-muted lg:h-8">
          <span>{chrome.elements}</span>
          <span>{chrome.console}</span>
          <span
            data-spot="network"
            className={cn(
              step > 0 &&
                "text-accent underline decoration-2 underline-offset-8"
            )}
          >
            {chrome.network}
          </span>
        </div>
        <div className="flex h-7 items-center gap-3.5 border-b border-border px-2.5 text-muted lg:h-8">
          <i className="size-2 rounded-full bg-destructive" />
          <span data-spot="keep" className="flex items-center gap-1.5">
            <i
              className={cn(
                "tour-tick size-3 rounded-[3px] border-[1.5px]",
                scene.kept ? "border-accent bg-accent" : "border-muted"
              )}
            />
            {chrome.keep}
          </span>
          <span data-spot="export" className="ml-auto">
            <DownloadSimpleIcon size={16} />
          </span>
        </div>
        <ul>
          {ROWS.slice(0, scene.rows)
            .slice(-4)
            .map(([host, size]) => {
              const leak = ROWS.findIndex(([name]) => name === host) >= LEAKS
              return (
                <li
                  key={host}
                  className={cn(
                    "rise flex h-4.5 items-center justify-between px-2.5 lg:h-6",
                    leak ? "bg-accent/10 text-accent" : "text-muted"
                  )}
                >
                  <span>{host}</span>
                  <span>{size}</span>
                </li>
              )
            })}
        </ul>
      </div>

      {step === 0 && !scene.open && (
        <div
          data-spot="keys"
          className="rise absolute inset-0 top-9 m-auto grid h-15 w-24 place-items-center rounded-xl border border-b-[5px] border-border bg-surface-2 text-lg font-bold"
        >
          {tools}
        </div>
      )}
      {scene.saved && (
        <div className="rise absolute top-[42%] left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-accent bg-surface px-4 py-3 text-sm font-semibold shadow-2xl">
          <FileIcon size={18} className="text-accent" />
          {SITE}.har
        </div>
      )}
      <div
        ref={light}
        className="tour-spot pointer-events-none absolute rounded-lg border-2 border-accent opacity-0"
      />
    </div>
  )
}
