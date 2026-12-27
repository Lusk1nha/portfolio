import type { MotionPreference } from "@/domain/motion/policy"
import type { PreferenceStorage } from "@/domain/ports/PreferenceStorage"
import { localPreferenceStorage } from "@/infrastructure/browser/localPreferenceStorage"

/** Also read by the inline script in index.html, before the first paint. */
export const MOTION_KEY = "portfolio:motion"

const listeners = new Set<() => void>()

export function createMotionPreference(storage: PreferenceStorage) {
  let value: MotionPreference | null = null

  return {
    get(): MotionPreference {
      if (value) return value
      const stored = storage.read(MOTION_KEY)
      value = stored === "on" || stored === "off" ? stored : "system"
      return value
    },
    set(next: MotionPreference) {
      value = next
      storage.write(MOTION_KEY, next)
      // CSS animations follow the same choice as the scripted ones.
      document.documentElement.dataset.motion = next
      listeners.forEach((notify) => notify())
    },
    subscribe(notify: () => void) {
      listeners.add(notify)
      return () => {
        listeners.delete(notify)
      }
    },
  }
}

export const motionPreference = createMotionPreference(localPreferenceStorage)
