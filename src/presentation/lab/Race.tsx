import {
  ArrowCounterClockwiseIcon,
  CornersInIcon,
  CornersOutIcon,
  PauseIcon,
  PlayIcon,
} from "@phosphor-icons/react"
import { useRef } from "react"
import type { ScreenPoint } from "@/domain/lab/camera"
import type { Experiment } from "@/domain/lab/experiments"
import type { EngineKind } from "@/domain/ports/Engine"
import { HTML_LANG } from "@/domain/value-objects/Language"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useHydrated } from "@/presentation/hooks/useHydrated"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import { bringIntoView } from "./bringIntoView"
import { useRace } from "./useRace"
import { useThrow } from "./useThrow"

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

/** Where the button throws, one after another: a keyboard cannot point. */
const TARGETS: ScreenPoint[] = [
  { x: -0.25, y: -0.15 },
  { x: 0.3, y: 0.1 },
  { x: 0.05, y: -0.35 },
]

/** One experiment, cut in two by a line: TypeScript on one side, Rust on the other. */
export function Race({
  experiment,
  first,
  autoStart,
  fullscreen,
  onFullscreen,
}: {
  experiment: Experiment
  /** Whether it is the one in sight when the page opens. */
  first: boolean
  /** Runs without being asked: the visitor already asked for another. */
  autoStart: boolean
  fullscreen: boolean
  onFullscreen: () => void
}) {
  const { t, language } = useLanguage()
  const hydrated = useHydrated()
  const {
    stage,
    canvases,
    status,
    readings,
    pictured,
    choice,
    size,
    wasm,
    offThread,
    ...race
  } = useRace(experiment, autoStart)
  const { hud } = t.lab
  const { title, text, limits, hint, unit, action } =
    t.lab.experiments[experiment.id]
  const started = status === "running" || status === "paused"
  const { ring, markAt, handlers } = useThrow(experiment, started, race)
  const thrown = useRef(0)
  // With reduced motion the camera stays where it is: there is no falling.
  const animate = useMotionPolicy()?.animate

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

  function throwOne() {
    const { x, y } = TARGETS[thrown.current++ % TARGETS.length]
    race.launch({ x, y }, { x: x + 0.2, y: y + 0.3 }, 0.6)
    markAt({ x, y })
  }

  return (
    <>
      <div
        ref={stage}
        data-status={status}
        className="relative isolate h-(--stage) touch-pan-y scroll-mt-[3.8125rem] overflow-hidden bg-[#04050a] text-white select-none"
        style={
          {
            "--split": 50,
            // Where the middle of the range's handle is.
            "--line": "calc(1.375rem + (100% - 2.75rem) * var(--split) / 100)",
          } as React.CSSProperties
        }
        {...handlers}
      >
        <img
          src={`/lab/${experiment.id}.webp`}
          alt=""
          width={1600}
          height={900}
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : undefined}
          decoding="async"
          draggable={false}
          data-gone={Boolean(
            pictured.typescript && (pictured.wasm || wasm.failed)
          )}
          className="absolute inset-0 size-full object-cover transition-opacity delay-700 data-[gone=true]:opacity-0"
        />
        {SIDES.map(({ engine, clip }) => (
          // The clip stays put while the picture slides under it.
          <div
            key={engine}
            className="absolute inset-0"
            style={
              engine === "typescript" && wasm.failed
                ? undefined
                : { clipPath: clip }
            }
          >
            <canvas
              ref={canvases[engine]}
              aria-hidden
              className="size-full opacity-0 transition-opacity duration-700 data-[shown=true]:opacity-100"
              data-shown={pictured[engine] ?? false}
            />
          </div>
        ))}

        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/45 via-transparent via-30%" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-black/75 to-transparent" />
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
                <p className="text-[13px] text-white/80">
                  {t.lab.without_rust}
                </p>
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
              className="pointer-events-none absolute inset-y-0 left-(--line) w-px bg-linear-to-b from-white/70 from-70% to-transparent to-82%"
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
              className="split-range absolute inset-x-0 top-[62%] h-11 w-full"
            />
          </>
        )}

        <div
          ref={ring}
          aria-hidden
          data-mark="off"
          className="aim pointer-events-none absolute size-20 -translate-1/2"
        >
          <svg viewBox="0 0 80 80" fill="none" strokeWidth="3">
            <circle cx="40" cy="40" r="34" stroke="rgb(255 255 255 / 0.3)" />
            <path
              d="M40 0v18M40 62v18M0 40h18M62 40h18M40 38v4"
              stroke="#fff"
              strokeWidth="2"
            />
            <circle
              className="aim-strength"
              cx="40"
              cy="40"
              r="34"
              pathLength="1"
              stroke="#ff9f38"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div
          data-started={started}
          className="pointer-events-none absolute inset-x-4 top-[40%] flex -translate-y-1/2 flex-col items-center gap-7 text-center transition-opacity duration-700 data-[started=true]:opacity-0"
        >
          <h2
            id={`${experiment.id}-title`}
            className="max-w-4xl text-4xl leading-[1.02] font-extrabold text-balance [text-shadow:0_0_32px_#000,0_2px_6px_#000] sm:text-7xl"
          >
            {title}
          </h2>
          {hydrated && !started && status !== "failed" && (
            <button
              type="button"
              onClick={() => {
                race.toggle()
                bringIntoView(stage.current!, animate)
              }}
              disabled={status === "loading"}
              className="pointer-events-auto flex min-h-14 cursor-pointer items-center gap-3 rounded-sm bg-(--accent) px-7 text-base font-bold text-(--accent-fg) disabled:opacity-70"
            >
              <PlayIcon size={18} weight="fill" aria-hidden />
              {t.lab.run}
            </button>
          )}
        </div>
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
              <button type="button" onClick={throwOne} className={CONTROL}>
                {action}
              </button>
            )}
            {started && experiment.dive && animate && (
              <button type="button" onClick={race.dive} className={CONTROL}>
                {t.lab.dive}
              </button>
            )}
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
            <button type="button" onClick={onFullscreen} className={CONTROL}>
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
        <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-(--fg) in-[:fullscreen]:hidden">
          {text}
        </p>
        <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-(--muted) in-[:fullscreen]:hidden">
          {limits} {t.lab.method}
        </p>
        <p className="mt-2 text-[13px] text-(--muted) in-[:fullscreen]:hidden">
          <time dateTime={experiment.date}>{experiment.date}</time>
        </p>
        {/* Only what is known: before it runs there is nothing to tell. */}
        {size !== undefined && (
          <dl className="mt-4 grid grid-cols-3 gap-x-6 in-[:fullscreen]:hidden">
            {[
              [unit, number(readings.typescript?.size ?? size)],
              [hud.size, wasm.size && `${number(wasm.size)} B`],
              [hud.thread, offThread ? hud.worker : hud.main_thread],
            ].map(
              ([name, value]) =>
                value && (
                  <div key={name} className="border-t border-(--border) pt-2">
                    <dt className="text-[13px] text-(--muted)">{name}</dt>
                    <dd className="text-[14px] text-(--fg) tabular-nums">
                      {value}
                    </dd>
                  </div>
                )
            )}
          </dl>
        )}
      </div>
    </>
  )
}
