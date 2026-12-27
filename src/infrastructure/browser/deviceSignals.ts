import type { MotionSignals } from "@/domain/motion/policy"

export type DeviceSignals = Omit<MotionSignals, "preference">

const QUERIES = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  finePointer: "(pointer: fine)",
  wide: "(min-width: 1024px)",
} as const

const matches = (query: string) => window.matchMedia?.(query).matches ?? false

export function readDeviceSignals(): DeviceSignals {
  const { connection } = navigator as { connection?: { saveData?: boolean } }
  return {
    reducedMotion: matches(QUERIES.reducedMotion),
    finePointer: matches(QUERIES.finePointer),
    wide: matches(QUERIES.wide),
    saveData: connection?.saveData ?? false,
  }
}

export function watchDeviceSignals(onChange: () => void): () => void {
  const lists = Object.values(QUERIES).flatMap(
    (query) => window.matchMedia?.(query) ?? []
  )
  lists.forEach((list) => list.addEventListener("change", onChange))
  return () =>
    lists.forEach((list) => list.removeEventListener("change", onChange))
}
