import { useMemo, useSyncExternalStore } from "react"
import { type MotionPolicy, resolveMotionPolicy } from "@/domain/motion/policy"
import {
  readDeviceSignals,
  watchDeviceSignals,
} from "@/infrastructure/browser/deviceSignals"
import { motionPreference } from "./motionPreference"

function subscribe(notify: () => void) {
  const stopDevice = watchDeviceSignals(notify)
  const stopChoice = motionPreference.subscribe(notify)
  return () => {
    stopDevice()
    stopChoice()
  }
}

/** A string, so React can tell snapshots apart without allocating objects. */
const snapshot = () =>
  JSON.stringify({
    ...readDeviceSignals(),
    preference: motionPreference.get(),
  })

/** Null on the server and during hydration: the device is not known yet. */
export function useMotionPolicy(): MotionPolicy | null {
  const signals = useSyncExternalStore(subscribe, snapshot, () => null)
  return useMemo(
    () => (signals ? resolveMotionPolicy(JSON.parse(signals)) : null),
    [signals]
  )
}
