import { useEffect, useReducer, useRef, useState } from "react"
import type { ScreenPoint } from "@/domain/lab/camera"
import { IDLE, transition } from "@/domain/lab/lifecycle"
import type { EngineKind } from "@/domain/ports/SimulationEngine"
import {
  canRunOffThread,
  startSimulation,
  type SimulationHost,
} from "@/infrastructure/lab/host"
import type {
  Bounds,
  SimulationCommand,
  SimulationEvent,
} from "@/infrastructure/lab/protocol"
import wasmUrl from "@/infrastructure/lab/gravity.wasm?url"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"

/** Without workers both universes share the page's thread: keep them small. */
const MAIN_THREAD_COUNT = 16_384
/** When Rust cannot run there is nothing to size the race by. */
const FALLBACK_COUNT = 65_536
/** Beyond this many pixels a sharper picture is not worth its cost. */
const MAX_PIXELS = 2_300_000

export type Readings = Extract<SimulationEvent, { type: "stats" }>

function pixelsOf(element: HTMLElement): Bounds {
  const { offsetWidth: width, offsetHeight: height } = element
  const scale = Math.min(
    window.devicePixelRatio,
    2,
    Math.sqrt(MAX_PIXELS / (width * height))
  )
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  }
}

/**
 * Two universes from the same instant, one stepped by TypeScript and one by
 * Rust. Nothing is downloaded until `toggle` is first called; both pause out of
 * view or when motion is turned off, and end with the component.
 */
export function useGalaxyRace() {
  const canvases = {
    typescript: useRef<HTMLCanvasElement>(null),
    wasm: useRef<HTMLCanvasElement>(null),
  }
  const hosts = useRef<Partial<Record<EngineKind, SimulationHost>>>({})
  const automatic = useRef(FALLBACK_COUNT)
  const [lifecycle, dispatch] = useReducer(transition, IDLE)
  const [choice, setChoice] = useState<number | null>(null)
  const [count, setCount] = useState<number>()
  const [wasm, setWasm] = useState<{ size?: number; failed?: boolean }>({})
  const [offThread, setOffThread] = useState<boolean>()
  const [readings, setReadings] = useState<
    Partial<Record<EngineKind, Readings>>
  >({})
  const animate = useMotionPolicy()?.animate
  const { status } = lifecycle

  const all = (command: SimulationCommand) =>
    Object.values(hosts.current).forEach((host) => host.send(command))

  function launchEngine(
    engine: EngineKind,
    wanted: number | null,
    ready: (count: number, wasmSize: number) => void,
    failed: () => void
  ) {
    const canvas = canvases[engine].current!
    hosts.current[engine] = startSimulation(
      canvas,
      {
        bounds: pixelsOf(canvas),
        count: wanted,
        engine,
        wasmUrl: new URL(wasmUrl, location.href).href,
        travel: animate !== false,
      },
      (event) => {
        if (event.type === "ready") ready(event.count, event.wasmSize)
        else if (event.type === "stats") {
          setReadings((r) => ({ ...r, [engine]: event }))
        } else failed()
      }
    )
  }

  function start() {
    const threaded = canRunOffThread()
    const wanted = threaded ? choice : MAIN_THREAD_COUNT
    setOffThread(threaded)
    dispatch("start")

    const startTypescript = (bodies: number) => {
      setCount(bodies)
      launchEngine(
        "typescript",
        bodies,
        () => dispatch("ready"),
        () => dispatch("fail")
      )
    }

    // Rust goes first: it decides how many stars both universes get.
    launchEngine(
      "wasm",
      wanted,
      (bodies, size) => {
        automatic.current = bodies
        setWasm({ size })
        startTypescript(bodies)
      },
      () => {
        hosts.current.wasm?.dispose()
        delete hosts.current.wasm
        setWasm({ failed: true })
        startTypescript(wanted ?? FALLBACK_COUNT)
      }
    )
  }

  function restart(next: number | null = choice) {
    setChoice(next)
    if (status === "idle") return
    const bodies = next ?? automatic.current
    setCount(bodies)
    setReadings({})
    all({ type: "reset", count: bodies })
  }

  useEffect(
    () => () => Object.values(hosts.current).forEach((host) => host.dispose()),
    []
  )

  useEffect(() => {
    if (status === "running") all({ type: "resume" })
    if (status === "paused") all({ type: "pause" })
  }, [status])

  // Turning motion off stops it; asking it to run afterwards is a choice.
  useEffect(() => {
    if (animate === false) dispatch("hidden")
  }, [animate])

  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let onScreen = true
    const update = () =>
      dispatch(onScreen && !document.hidden ? "shown" : "hidden")
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      update()
    })
    observer.observe(stage.current!)
    // Also what makes the picture sharp again in full screen.
    const resize = new ResizeObserver(([{ target }]) => {
      const bounds = pixelsOf(target as HTMLElement)
      if (bounds.width && bounds.height) all({ type: "resize", bounds })
    })
    resize.observe(stage.current!)
    document.addEventListener("visibilitychange", update)
    return () => {
      observer.disconnect()
      resize.disconnect()
      document.removeEventListener("visibilitychange", update)
    }
  }, [])

  return {
    stage,
    canvases,
    status,
    choice,
    count,
    wasm,
    offThread,
    readings,
    toggle: () => (status === "idle" ? start() : dispatch("toggle")),
    restart,
    launch: (from: ScreenPoint, to: ScreenPoint) =>
      all({ type: "launch", from, to }),
  }
}
