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
import { gateOf } from "@/domain/immersive/tiers"
import { createWheel } from "@/domain/immersive/wheel"
import type { ImmersiveCopy } from "@/i18n/immersive/pt"
import { readImmersiveSignals } from "@/infrastructure/browser/immersiveSignals"
import { SYNTAX } from "@/infrastructure/data/syntax.data"
import { useTheme } from "@/presentation/contexts/useTheme"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { motionPreference } from "@/presentation/motion/motionPreference"
import "./immersive.css"
import { PANELS } from "./panels/panels"
import { DioramaPoster } from "./poster/DioramaPoster"

/** Themes without syntax colours of their own tell states by what they have. */
const PLAIN = {
  active: "var(--success)",
  released: "var(--fg)",
  delivered: "var(--muted)",
  wip: "color-mix(in oklab, var(--success), var(--fg))",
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
  const [gate] = useState(() =>
    gateOf(readImmersiveSignals(motionPreference.get()))
  )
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

  const [wheel] = useState(createWheel)
  function onWheel(event: WheelEvent) {
    const by = wheel(event.deltaY || event.deltaX, event.timeStamp)
    if (by) setId(step(id, by))
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const { key } = event
    if (key === "ArrowRight") setId(step(id, 1))
    else if (key === "ArrowLeft") setId(step(id, -1))
    else setId(STATIONS[Number(key) - 1]?.id ?? id)
  }

  function onCancel(event: SyntheticEvent) {
    event.preventDefault()
    onExit()
  }

  function chooseInPicture(project: number) {
    setId("projects")
    setChosen(project)
  }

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
      <div className="im-view" onWheel={onWheel}>
        <DioramaPoster
          station={STATIONS[index]}
          colors={colors}
          chosen={chosen}
          onChoose={chooseInPicture}
        />
      </div>

      <header className="im-bar">
        <p aria-hidden className="im-title">
          lucas@portfolio:~/system
        </p>
        <p className="im-status">
          tier 0 · svg{gate && ` · ${copy.gate[gate]}`}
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
        <Panel colors={colors} chosen={chosen} onChoose={setChosen} />
        <p className="im-about">{copy.about[id]}</p>
      </div>

      <nav ref={stops} className="im-stops" aria-label={copy.stations}>
        {STATIONS.map((station, i) => (
          <button
            key={station.id}
            type="button"
            className="im-stop"
            aria-current={station.id === id ? "step" : undefined}
            onClick={() => setId(station.id)}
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
