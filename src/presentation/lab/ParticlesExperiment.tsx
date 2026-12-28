import { PauseIcon, PlayIcon } from "@phosphor-icons/react"
import type { EngineKind } from "@/domain/ports/SimulationEngine"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useHydrated } from "@/presentation/hooks/useHydrated"
import { useSimulation } from "./useSimulation"

/** Names of technologies, the same in every language. */
const ENGINES: Record<EngineKind, string> = {
  wasm: "Rust · WASM",
  typescript: "TypeScript",
}

const CONTROL =
  "selectable flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-(--muted) px-3 text-[13px] text-(--fg) disabled:cursor-default disabled:opacity-50"

export function ParticlesExperiment() {
  const { t } = useLanguage()
  const hydrated = useHydrated()
  const { canvas, status, engine, readings, toggle, choose, push, release } =
    useSimulation()
  const { hud } = t.lab

  const label =
    status === "running"
      ? t.lab.pause
      : status === "paused"
        ? t.lab.resume
        : t.lab.run

  const values: [string, string | undefined][] = [
    [hud.engine, readings.engine && ENGINES[readings.engine]],
    [
      hud.size,
      readings.wasmSize
        ? `${(readings.wasmSize / 1000).toFixed(1)} KB`
        : undefined,
    ],
    [hud.step, readings.stepMs?.toFixed(2).concat(" ms")],
    [hud.particles, readings.particles?.toString()],
    [
      hud.thread,
      readings.offThread === undefined
        ? undefined
        : readings.offThread
          ? hud.worker
          : hud.main_thread,
    ],
  ]

  return (
    <div>
      {/* Without JavaScript there is nothing to press. */}
      {hydrated && (
        <div className="mb-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={toggle}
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
          {(Object.keys(ENGINES) as EngineKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={engine === kind}
              data-selected={engine === kind}
              disabled={kind === "wasm" && readings.wasmSize === null}
              onClick={() => choose(kind)}
              className={CONTROL}
            >
              {ENGINES[kind]}
            </button>
          ))}
        </div>
      )}

      <canvas
        ref={canvas}
        aria-hidden
        data-status={status}
        onPointerMove={(event) => push(event.clientX, event.clientY)}
        onPointerLeave={release}
        onPointerUp={release}
        className="h-80 w-full touch-pan-y rounded-md border border-(--border) bg-(--surface) sm:h-96"
      />
      <p className="mt-2 text-[13px] text-(--muted)">
        {status === "failed" ? t.lab.failed : t.lab.hint}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-5">
        {values.map(([name, value]) => (
          <div key={name} className="border-t border-(--border) pt-2">
            <dt className="text-[13px] text-(--muted)">{name}</dt>
            <dd className="text-[14px] text-(--fg) tabular-nums">
              {value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
