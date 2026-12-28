import { useCallback, useEffect, useReducer, useRef, useState } from "react"
import { particleCount } from "@/domain/lab/budget"
import { IDLE, transition } from "@/domain/lab/lifecycle"
import { NO_POINTER, type Pointer } from "@/domain/lab/particles"
import type { EngineKind } from "@/domain/ports/SimulationEngine"
import {
  canRunOffThread,
  startSimulation,
  type SimulationHost,
} from "@/infrastructure/lab/host"
import wasmUrl from "@/infrastructure/lab/particles.wasm?url"
import { useTheme } from "@/presentation/contexts/useTheme"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"

/** How far the pointer pushes, in canvas pixels. */
const REACH = 60

const accent = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()

export interface Readings {
  readonly engine: EngineKind
  readonly offThread: boolean
  readonly particles: number
  readonly wasmSize?: number | null
  readonly stepMs?: number
}

/**
 * Drives one simulation on a canvas. Nothing is downloaded until `toggle` is
 * first called; it pauses out of view, when motion is turned off, and is
 * disposed with the component.
 */
export function useSimulation() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const host = useRef<SimulationHost>(null)
  const [lifecycle, dispatch] = useReducer(transition, IDLE)
  const [engine, setEngine] = useState<EngineKind>("wasm")
  const [readings, setReadings] = useState<Partial<Readings>>({})
  const { theme } = useTheme()
  const animate = useMotionPolicy()?.animate
  const { status } = lifecycle
  const started = status !== "idle"

  function start() {
    const element = canvas.current!
    const offThread = canRunOffThread()
    const count = particleCount({
      cores: navigator.hardwareConcurrency ?? 0,
      finePointer: matchMedia("(pointer: fine)").matches,
      wide: matchMedia("(min-width: 1024px)").matches,
      offThread,
    })
    const { width, height } = element.getBoundingClientRect()
    setReadings({ offThread, particles: count })
    dispatch("start")
    host.current = startSimulation(
      element,
      {
        bounds: { width: Math.round(width), height: Math.round(height) },
        count,
        engine,
        wasmUrl: new URL(wasmUrl, location.href).href,
        color: accent(),
      },
      (event) => {
        if (event.type === "fail") return dispatch("fail")
        if (event.type === "stats") {
          const { engine: running, stepMs } = event
          return setReadings((r) => ({ ...r, engine: running, stepMs }))
        }
        setReadings((r) => ({ ...r, wasmSize: event.wasmSize }))
        if (event.wasmSize === null) setEngine("typescript")
        dispatch("ready")
      }
    )
  }

  useEffect(() => () => host.current?.dispose(), [])

  useEffect(() => {
    if (status === "running") host.current?.send({ type: "resume" })
    if (status === "paused") host.current?.send({ type: "pause" })
  }, [status])

  // Turning motion off stops it; asking it to run afterwards is a choice.
  useEffect(() => {
    if (animate === false) dispatch("hidden")
  }, [animate])

  useEffect(() => {
    if (!started) return
    // The theme's variables are applied by a parent effect, which runs later.
    const frame = requestAnimationFrame(() =>
      host.current?.send({ type: "color", color: accent() })
    )
    return () => cancelAnimationFrame(frame)
  }, [theme, started])

  useEffect(() => {
    let onScreen = true
    const update = () =>
      dispatch(onScreen && !document.hidden ? "shown" : "hidden")
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      update()
    })
    observer.observe(canvas.current!)
    document.addEventListener("visibilitychange", update)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", update)
    }
  }, [])

  const choose = useCallback((next: EngineKind) => {
    setEngine(next)
    setReadings((r) => ({ ...r, stepMs: undefined }))
    host.current?.send({ type: "engine", engine: next })
  }, [])

  const point = useCallback((pointer: Pointer) => {
    host.current?.send({ type: "pointer", pointer })
  }, [])

  return {
    canvas,
    status,
    engine,
    readings,
    toggle: () => (status === "idle" ? start() : dispatch("toggle")),
    choose,
    push: (clientX: number, clientY: number) => {
      const element = canvas.current!
      const box = element.getBoundingClientRect()
      // The bitmap keeps the size it started with, whatever the box is now.
      const scale = element.offsetWidth / box.width || 1
      point({
        x: (clientX - box.left) * scale,
        y: (clientY - box.top) * scale,
        radius: REACH,
      })
    },
    release: () => point(NO_POINTER),
  }
}
