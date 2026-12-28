import {
  type KeyboardEvent,
  type SyntheticEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type WheelEvent,
} from "react"
import { type StationId, STATIONS, step } from "@/domain/immersive/stations"
import {
  asksFirst,
  chooseTier,
  gateOf,
  type Tier,
} from "@/domain/immersive/tiers"
import { createWheel } from "@/domain/immersive/wheel"
import type { SceneStats } from "@/domain/ports/ImmersiveScene"
import type { ImmersiveCopy } from "@/i18n/immersive/pt"
import { readImmersiveSignals } from "@/infrastructure/browser/immersiveSignals"
import { SYNTAX } from "@/infrastructure/data/syntax.data"
import { useTheme } from "@/presentation/contexts/useTheme"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { motionPreference } from "@/presentation/motion/motionPreference"
import "./immersive.css"
import { PANELS } from "./panels/panels"
import { SCENE_KB } from "./stage/sceneSize"
import { Stage } from "./stage/Stage"

/** Themes without syntax colours of their own tell states by what they have. */
const PLAIN = {
  active: "var(--success)",
  released: "var(--fg)",
  delivered: "var(--muted)",
  wip: "color-mix(in oklab, var(--success), var(--fg))",
}

/** The scene about itself, in the words of a terminal. */
function readings(tier: Tier, stats: SceneStats | null) {
  const line = `tier ${tier} · webgl2`
  if (!stats?.fps) return line
  return `${line} · ${stats.fps} fps · ${stats.drawCalls} draws`
}

/**
 * The immersive mode: a dialog over the page, with the picture for the eyes and
 * everything it stands for as text. The browser keeps the focus inside and
 * gives it back at the end; the page underneath does not move.
 */
export default function ImmersiveDialog({
  copy,
  onExit,
}: {
  copy: ImmersiveCopy
  onExit: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const stops = useRef<HTMLElement>(null)
  const [id, setId] = useState<StationId>("boot")
  const [chosen, setChosen] = useState<number | null>(null)
  const [pointed, setPointed] = useState<number | null>(null)
  const [signals] = useState(() => readImmersiveSignals(motionPreference.get()))
  const gate = gateOf(signals)
  const [scene, setScene] = useState<"on" | "ask" | "failed">(
    asksFirst(signals) ? "ask" : "on"
  )
  const [stats, setStats] = useState<SceneStats | null>(null)
  const tier = scene === "on" ? chooseTier(signals) : "0"
  const { theme } = useTheme()
  const { projects } = useCatalog()
  const colors = useMemo(
    () => projects.map(({ status }) => (SYNTAX[theme] ?? PLAIN)[status]),
    [projects, theme]
  )
  const index = STATIONS.findIndex((station) => station.id === id)

  // Before React takes the dialog away: closing is what gives the focus back.
  useLayoutEffect(() => {
    const element = dialog.current!
    const page = document.documentElement
    const { overflow } = page.style
    element.showModal()
    stops.current?.querySelector("button")?.focus()
    page.style.overflow = "hidden"
    return () => {
      page.style.overflow = overflow
      element.close()
    }
  }, [])

  useEffect(() => {
    panel.current?.scrollTo?.(0, 0)
    // What had the focus may have gone with the last stop: without this, the
    // keyboard would be talking to nobody.
    if (document.activeElement === document.body) {
      stops.current?.querySelector<HTMLElement>("[aria-current]")?.focus()
    }
  }, [id])

  function go(next: StationId) {
    setId(next)
    // The row the mouse or the focus was on may be gone, and says nothing.
    if (next !== id) setPointed(null)
  }

  const [wheel] = useState(createWheel)
  function onWheel(event: WheelEvent) {
    const by = wheel(event.deltaY || event.deltaX, event.timeStamp)
    if (by) go(step(id, by))
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const { key } = event
    if (key === "ArrowRight") go(step(id, 1))
    else if (key === "ArrowLeft") go(step(id, -1))
    else go(STATIONS[Number(key) - 1]?.id ?? id)
  }

  function onCancel(event: SyntheticEvent) {
    event.preventDefault()
    onExit()
  }

  function chooseInPicture(project: number) {
    go("projects")
    setChosen(project)
  }

  const failed = scene === "failed" && copy.failed
  const Panel = PANELS[id]

  return (
    <dialog
      ref={dialog}
      className="im-stage"
      data-still={gate === "less-motion"}
      aria-label={copy.label}
      onKeyDown={onKeyDown}
      onCancel={onCancel}
      // The browser may close it without asking; the page has to know.
      onClose={() => {
        if (!dialog.current?.open) onExit()
      }}
    >
      <div
        className="im-view"
        onWheel={onWheel}
        // Pressing the picture must not take the focus from the keyboard.
        onMouseDown={(event) => event.preventDefault()}
      >
        <Stage
          tier={tier}
          station={STATIONS[index]}
          colors={colors}
          pointed={pointed}
          chosen={chosen}
          onPoint={setPointed}
          onChoose={chooseInPicture}
          onStats={setStats}
          onFailed={() => {
            setScene("failed")
            setPointed(null)
          }}
        />
        {scene === "ask" && !gate && (
          <button
            type="button"
            className="im-load"
            onClick={() => setScene("on")}
          >
            [ {copy.load} · {SCENE_KB} KB ]
          </button>
        )}
        {tier !== "0" && pointed !== null && (
          <p aria-hidden className="im-pointed">
            {projects[pointed].name}
          </p>
        )}
      </div>

      <header className="im-bar">
        <p aria-hidden className="im-title">
          lucas@portfolio:~/system
        </p>
        <p className="im-status">
          {tier === "0"
            ? ["tier 0 · svg", gate && copy.gate[gate], failed]
                .filter(Boolean)
                .join(" · ")
            : readings(tier, stats)}
        </p>
        <button type="button" className="im-exit" onClick={onExit}>
          [ {copy.exit} <kbd>esc</kbd> ]
        </button>
      </header>

      <div
        ref={panel}
        className="im-panel"
        role="region"
        aria-label={copy.station[id]}
        // It scrolls, so the keyboard has to reach it.
        tabIndex={0}
      >
        <Panel
          colors={colors}
          pointed={pointed}
          chosen={chosen}
          onPoint={setPointed}
          onChoose={setChosen}
        />
        <p className="im-about">{copy.about[id]}</p>
      </div>

      <nav ref={stops} className="im-stops" aria-label={copy.stations}>
        {STATIONS.map((station, i) => (
          <button
            key={station.id}
            type="button"
            className="im-stop"
            aria-current={station.id === id ? "step" : undefined}
            onClick={() => go(station.id)}
          >
            <span aria-hidden>{i + 1}</span> {copy.station[station.id]}
          </button>
        ))}
        <p className="im-keys">{copy.keys}</p>
      </nav>

      <p role="status" className="im-spoken">
        {index + 1}/{STATIONS.length}: {copy.station[id]}
      </p>
    </dialog>
  )
}
