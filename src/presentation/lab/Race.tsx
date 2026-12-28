import {
  ArrowCounterClockwiseIcon,
  CornersInIcon,
  CornersOutIcon,
  PauseIcon,
  PlayIcon,
} from "@phosphor-icons/react"
import { useEffect, useRef, useState, type PointerEvent } from "react"
import type { ScreenPoint } from "@/domain/lab/camera"
import type { Experiment } from "@/domain/lab/experiments"
import type { EngineKind } from "@/domain/ports/Engine"
import { HTML_LANG } from "@/domain/value-objects/Language"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useHydrated } from "@/presentation/hooks/useHydrated"
import { useRace } from "./useRace"

const CONTROL =
  "selectable flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-(--muted) px-3 text-[13px] text-(--fg) tabular-nums disabled:cursor-default disabled:opacity-50"

/**
 * The two pictures lie on top of each other, each showing its side of the line.
 * Names of technologies are the same in every language.
 */
const SIDES: { engine: EngineKind; name: string; clip: string; at: string }[] =
  [
    {
      engine: "typescript",
      name: "TypeScript",
      clip: "inset(0 calc(100% - var(--line)) 0 0)",
      at: "left-0 items-start",
    },
    {
      engine: "wasm",
      name: "Rust · WASM",
      clip: "inset(0 0 0 var(--line))",
      at: "right-0 items-end text-right",
    },
  ]

function pointIn({
  currentTarget,
  clientX,
  clientY,
}: PointerEvent<HTMLElement>): ScreenPoint {
  const box = currentTarget.getBoundingClientRect()
  return {
    x: ((clientX - box.left) / box.width) * 2 - 1,
    y: 1 - ((clientY - box.top) / box.height) * 2,
  }
}

function useFullscreen() {
  const element = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  useEffect(() => {
    const update = () => setActive(document.fullscreenElement !== null)
    document.addEventListener("fullscreenchange", update)
    return () => document.removeEventListener("fullscreenchange", update)
  }, [])
  // Refused or missing (iPhone): the page is still there as it was.
  const toggle = () =>
    void (
      active
        ? document.exitFullscreen()
        : element.current?.requestFullscreen?.()
    )?.catch(() => {})
  return { element, active, toggle }
}

/** One experiment, cut in two by a line: TypeScript on one side, Rust on the other. */
export function Race({
  experiment,
  first,
}: {
  experiment: Experiment
  /** Whether it is the one in sight when the page opens. */
  first: boolean
}) {
  const { t, language } = useLanguage()
  const hydrated = useHydrated()
  const {
    stage,
    canvases,
    status,
    readings,
    choice,
    size,
    wasm,
    offThread,
    ...race
  } = useRace(experiment)
  const {
    element: wrapper,
    active: fullscreen,
    toggle: toggleFullscreen,
  } = useFullscreen()
  const pressed = useRef<ScreenPoint>(null)
  const { hud } = t.lab
  const { hint, unit } = t.lab.experiments[experiment.id]
  const started = status === "running" || status === "paused"

  const number = (value: number, digits = 0) =>
    value.toLocaleString(HTML_LANG[language], {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })

  const label =
    status === "running"
      ? t.lab.pause
      : status === "paused"
        ? t.lab.resume
        : t.lab.run

  function release(event: PointerEvent<HTMLElement>) {
    const from = pressed.current
    pressed.current = null
    if (from && started) race.launch(from, pointIn(event))
  }

  return (
    <div
      ref={wrapper}
      className="relative left-1/2 flex w-dvw -translate-x-1/2 flex-col bg-(--bg) [&:fullscreen]:left-0 [&:fullscreen]:translate-x-0"
    >
      <div
        ref={stage}
        data-status={status}
        className="relative isolate h-[min(82svh,60rem)] min-h-0 touch-pan-y overflow-hidden bg-[#04050a] text-white select-none in-[:fullscreen]:h-auto in-[:fullscreen]:flex-1"
        style={
          {
            "--split": 50,
            // Where the middle of the range's handle is.
            "--line": "calc(1.375rem + (100% - 2.75rem) * var(--split) / 100)",
          } as React.CSSProperties
        }
        onPointerDown={(event) => (pressed.current = pointIn(event))}
        onPointerUp={release}
        onPointerCancel={() => (pressed.current = null)}
      >
        <img
          src={`/lab/${experiment.id}.webp`}
          alt=""
          width={1600}
          height={900}
          loading={first ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          className="absolute inset-0 size-full object-cover"
        />
        {SIDES.map(({ engine, clip }) => (
          <canvas
            key={engine}
            ref={canvases[engine]}
            aria-hidden
            className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 data-[shown=true]:opacity-100"
            data-shown={started && !(engine === "wasm" && wasm.failed)}
            style={
              engine === "typescript" && wasm.failed
                ? undefined
                : { clipPath: clip }
            }
          />
        ))}

        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/45 via-transparent via-30%" />
        {SIDES.map(({ engine, name, at }) => {
          const side = readings[engine]
          return (
            <div
              key={engine}
              data-engine={engine}
              className={`pointer-events-none absolute top-0 flex max-w-1/2 flex-col gap-1 p-4 tabular-nums sm:p-6 ${at}`}
            >
              <p className="text-[14px] font-bold sm:text-base">{name}</p>
              {engine === "wasm" && wasm.failed ? (
                <p className="text-[13px] text-white/80">{t.lab.failed}</p>
              ) : (
                started && (
                  <>
                    <p className="text-5xl leading-none font-extrabold sm:text-7xl">
                      {side ? number(side.fps) : "—"}
                      <span className="ml-1 text-[14px] font-normal text-white/75">
                        fps
                      </span>
                    </p>
                    <p className="text-[13px] text-white/75">
                      {hud.step} {side ? `${number(side.stepMs, 1)} ms` : "—"}
                    </p>
                    <p className="text-[13px] text-white/75">
                      {hud.time}{" "}
                      {side ? `${number(side.steps / 60, 1)} s` : "—"}
                    </p>
                  </>
                )
              )}
            </div>
          )
        })}

        {started && !wasm.failed && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-(--line) w-px bg-white/60"
            />
            <input
              type="range"
              min={0}
              max={100}
              defaultValue={50}
              aria-label={t.lab.split}
              onPointerDown={(event) => event.stopPropagation()}
              onChange={({ currentTarget }) =>
                stage.current?.style.setProperty("--split", currentTarget.value)
              }
              className="split-range absolute inset-x-0 top-[78%] h-11 w-full"
            />
          </>
        )}

        {hydrated && !started && status !== "failed" && (
          <button
            type="button"
            onClick={() => {
              race.toggle()
              stage.current?.scrollIntoView({ block: "center" })
            }}
            disabled={status === "loading"}
            className="absolute top-[28%] left-1/2 flex min-h-14 -translate-1/2 cursor-pointer items-center gap-3 rounded-sm bg-(--accent) px-7 text-base font-bold text-(--accent-fg) disabled:opacity-70"
          >
            <PlayIcon size={18} weight="fill" aria-hidden />
            {t.lab.run}
          </button>
        )}
        {status === "failed" && (
          <p className="absolute inset-x-4 top-1/2 text-center text-[15px]">
            {t.lab.failed}
          </p>
        )}
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 xl:px-0">
        {/* Without JavaScript there is nothing to press. */}
        {hydrated && (
          <div className="flex flex-wrap items-center gap-2">
            {started && (
              <button type="button" onClick={race.toggle} className={CONTROL}>
                {status === "running" ? (
                  <PauseIcon size={14} aria-hidden />
                ) : (
                  <PlayIcon size={14} aria-hidden />
                )}
                {label}
              </button>
            )}
            <button
              type="button"
              onClick={() => race.restart()}
              disabled={!started}
              className={CONTROL}
            >
              <ArrowCounterClockwiseIcon size={14} aria-hidden />
              {t.lab.restart}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className={CONTROL}
            >
              {fullscreen ? (
                <CornersInIcon size={14} aria-hidden />
              ) : (
                <CornersOutIcon size={14} aria-hidden />
              )}
              {fullscreen ? t.lab.leave_fullscreen : t.lab.fullscreen}
            </button>
            <div
              role="group"
              aria-label={unit}
              className="flex flex-wrap items-center gap-2 lg:ml-auto"
            >
              <span aria-hidden className="text-[13px] text-(--muted)">
                {unit}
              </span>
              {[null, ...experiment.presets].map((preset) => (
                <button
                  key={preset ?? "auto"}
                  type="button"
                  aria-pressed={choice === preset}
                  data-selected={choice === preset}
                  disabled={status === "loading" || offThread === false}
                  onClick={() => race.restart(preset)}
                  className={CONTROL}
                >
                  {preset === null ? t.lab.auto : number(preset)}
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="mt-3 text-[13px] text-(--muted)">{hint}</p>
        <dl className="mt-4 grid grid-cols-3 gap-x-6 in-[:fullscreen]:hidden">
          {[
            [unit, size && number(size)],
            [hud.size, wasm.size && `${number(wasm.size)} B`],
            [
              hud.thread,
              offThread === undefined
                ? undefined
                : offThread
                  ? hud.worker
                  : hud.main_thread,
            ],
          ].map(([name, value]) => (
            <div key={String(name)} className="border-t border-(--border) pt-2">
              <dt className="text-[13px] text-(--muted)">{name}</dt>
              <dd className="text-[14px] text-(--fg) tabular-nums">
                {value || "—"}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
