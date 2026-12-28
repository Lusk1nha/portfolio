import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react"
import type { ScreenPoint } from "@/domain/lab/camera"
import type { Experiment } from "@/domain/lab/experiments"
import { IDLE, transition } from "@/domain/lab/lifecycle"
import type { EngineKind } from "@/domain/ports/Engine"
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
import { createFollower } from "./follower"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"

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
 * An experiment run twice from the same instant, by TypeScript and by Rust.
 * Nothing is downloaded until `toggle` is first called; both pause out of view
 * or when motion is turned off, and end with the component.
 */
export function useRace(
  { id: experiment, onMainThread, withoutRust }: Experiment,
  autoStart: boolean
) {
  const canvases = {
    typescript: useRef<HTMLCanvasElement>(null),
    wasm: useRef<HTMLCanvasElement>(null),
  }
  const hosts = useRef<Partial<Record<EngineKind, SimulationHost>>>({})
  const followers = useRef<ReturnType<typeof createFollower>[]>([])
  const automatic = useRef(withoutRust)
  const [lifecycle, dispatch] = useReducer(transition, IDLE)
  const [choice, setChoice] = useState<number | null>(null)
  const [size, setSize] = useState<number>()
  const [wasm, setWasm] = useState<{ size?: number; failed?: boolean }>({})
  const [offThread, setOffThread] = useState<boolean>()
  const [readings, setReadings] = useState<
    Partial<Record<EngineKind, Readings>>
  >({})
  /** Until then the still picture stays: a slow machine takes seconds. */
  const [pictured, setPictured] = useState<
    Partial<Record<EngineKind, boolean>>
  >({})
  const animate = useMotionPolicy()?.animate
  const { status } = lifecycle

  const all = (command: SimulationCommand) =>
    Object.values(hosts.current).forEach((host) => host.send(command))

  function launchEngine(
    engine: EngineKind,
    wanted: number | null,
    ready: (size: number, wasmSize: number) => void,
    failed: () => void
  ) {
    const canvas = canvases[engine].current!
    const follower = createFollower(canvas)
    followers.current.push(follower)
    hosts.current[engine] = startSimulation(
      canvas,
      {
        bounds: pixelsOf(canvas),
        experiment,
        size: wanted,
        engine,
        travel: animate !== false,
      },
      (event) => {
        if (event.type === "ready") ready(event.size, event.wasmSize)
        else if (event.type === "stats") {
          setReadings((r) => ({ ...r, [engine]: event }))
        } else if (event.type === "pictured") {
          setPictured((all) => ({ ...all, [engine]: true }))
        } else if (event.type === "turned") follower.shown(event)
        else failed()
      }
    )
  }

  function start() {
    const threaded = canRunOffThread()
    const wanted = threaded ? choice : onMainThread
    setOffThread(threaded)
    dispatch("start")

    const startTypescript = (size: number) => {
      setSize(size)
      launchEngine(
        "typescript",
        size,
        () => dispatch("ready"),
        () => dispatch("fail")
      )
    }

    // Rust goes first: it decides the size of both. That is on purpose, and
    // said on the page: sized by TypeScript both would be smooth, and there
    // would be nothing to compare.
    launchEngine(
      "wasm",
      wanted,
      (fitting, bytes) => {
        automatic.current = fitting
        setWasm({ size: bytes })
        startTypescript(fitting)
      },
      () => {
        hosts.current.wasm?.dispose()
        delete hosts.current.wasm
        setWasm({ failed: true })
        startTypescript(wanted ?? withoutRust)
      }
    )
  }

  function restart(wanted: number | null = choice) {
    setChoice(wanted)
    if (status === "idle") return
    const next = wanted ?? automatic.current
    setSize(next)
    setReadings({})
    all({ type: "reset", size: next })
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

  // A tick later, so that a mount undone at once starts nothing.
  const begin = useEffectEvent(() => status === "idle" && start())
  useEffect(() => {
    if (!autoStart) return
    const timer = setTimeout(begin)
    return () => clearTimeout(timer)
  }, [autoStart])

  return {
    stage,
    canvases,
    status,
    choice,
    size,
    wasm,
    offThread,
    readings,
    pictured,
    toggle: () => (status === "idle" ? start() : dispatch("toggle")),
    restart,
    launch: (from: ScreenPoint, to: ScreenPoint, power: number) =>
      all({ type: "launch", from, to, power }),
    turn: (by: ScreenPoint) => {
      followers.current.forEach((follower) => follower.turn(by))
      all({ type: "turn", ...by })
    },
    dive: () => all({ type: "dive" }),
  }
}
