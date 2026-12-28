import {
  ArrowCounterClockwiseIcon,
  PauseIcon,
  PlayIcon,
} from "@phosphor-icons/react"
import { useRef, type PointerEvent } from "react"
import { fitWorld, PRESETS } from "@/domain/lab/galaxy"
import type { EngineKind } from "@/domain/ports/SimulationEngine"
import { HTML_LANG } from "@/domain/value-objects/Language"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useHydrated } from "@/presentation/hooks/useHydrated"
import { useGalaxyRace } from "./useGalaxyRace"

/** Names of technologies, the same in every language. */
const PANELS: [EngineKind, string][] = [
  ["typescript", "TypeScript"],
  ["wasm", "Rust · WASM"],
]

const CONTROL =
  "selectable flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-(--muted) px-3 text-[13px] text-(--fg) tabular-nums disabled:cursor-default disabled:opacity-50"

/** Frames a drag is worth: a longer one throws the hole faster. */
const THROW = 60

export function GalaxyExperiment() {
  const { t, language } = useLanguage()
  const hydrated = useHydrated()
  const {
    stage,
    canvases,
    status,
    readings,
    choice,
    count,
    wasm,
    offThread,
    ...race
  } = useGalaxyRace()
  const pressed = useRef<{ x: number; y: number }>(null)
  const { hud } = t.lab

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

  function at({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) {
    const box = currentTarget.getBoundingClientRect()
    const world = fitWorld(box.width, box.height)
    return {
      x: (clientX - box.left - world.x) / world.scale,
      y: (clientY - box.top - world.y) / world.scale,
    }
  }

  function release(event: PointerEvent<HTMLElement>) {
    const from = pressed.current
    pressed.current = null
    if (!from) return
    const to = at(event)
    race.launch({
      ...from,
      vx: (to.x - from.x) / THROW,
      vy: (to.y - from.y) / THROW,
    })
  }

  return (
    <div>
      {/* Without JavaScript there is nothing to press. */}
      {hydrated && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={race.toggle}
            disabled={status === "loading" || status === "failed"}
            className={CONTROL}
          >
            {status === "running" ? (
              <PauseIcon size={14} aria-hidden />
            ) : (
              <PlayIcon size={14} aria-hidden />
            )}
            {label}
          </button>
          <button
            type="button"
            onClick={() => race.restart()}
            disabled={status === "idle" || status === "loading"}
            className={CONTROL}
          >
            <ArrowCounterClockwiseIcon size={14} aria-hidden />
            {t.lab.restart}
          </button>
          <div
            role="group"
            aria-label={hud.stars}
            className="flex flex-wrap items-center gap-2 sm:ml-auto"
          >
            <span aria-hidden className="text-[13px] text-(--muted)">
              {hud.stars}
            </span>
            {[null, ...PRESETS].map((preset) => (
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

      <div
        ref={stage}
        data-status={status}
        className="grid gap-3 md:grid-cols-2"
      >
        {PANELS.map(([engine, name]) => {
          const panel = readings[engine]
          const missing = engine === "wasm" && wasm.failed
          return (
            <figure
              key={engine}
              data-engine={engine}
              className="overflow-hidden rounded-md border border-(--border) bg-(--surface)"
            >
              <figcaption className="flex items-baseline justify-between gap-3 border-b border-(--border) px-3 py-2">
                <span className="text-[14px] font-bold text-(--fg)">
                  {name}
                </span>
                <span className="text-[13px] text-(--muted) tabular-nums">
                  {hud.step}: {panel ? `${number(panel.stepMs, 1)} ms` : "—"}
                </span>
              </figcaption>
              <div className="relative">
                <canvas
                  ref={canvases[engine]}
                  aria-hidden
                  onPointerDown={(event) => (pressed.current = at(event))}
                  onPointerUp={release}
                  onPointerCancel={() => (pressed.current = null)}
                  className="aspect-[3/2] w-full cursor-crosshair touch-pan-y bg-[#05070c]"
                />
                {missing && (
                  <p className="absolute inset-0 flex items-center p-4 text-[14px] text-white/80">
                    {t.lab.failed}
                  </p>
                )}
                <p className="pointer-events-none absolute inset-x-3 bottom-2 flex items-end justify-between tabular-nums">
                  <span className="text-3xl leading-none font-extrabold text-white">
                    {panel ? number(panel.fps) : "—"}
                    <span className="ml-1 text-[13px] font-normal text-white/70">
                      fps
                    </span>
                  </span>
                  <span className="text-[13px] text-white/70">
                    {hud.time}{" "}
                    {panel ? `${number(panel.steps / 60, 1)} s` : "—"}
                  </span>
                </p>
              </div>
            </figure>
          )
        })}
      </div>

      <p className="mt-2 text-[13px] text-(--muted)">
        {status === "failed" ? t.lab.failed : t.lab.hint}
      </p>

      <dl className="mt-4 grid grid-cols-3 gap-x-6">
        {[
          [hud.stars, count && number(count)],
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
  )
}
