import { useSyncExternalStore } from "react"

/**
 * Minimal external store. The server snapshot is always `fallback`, so stored
 * visitor preferences apply right after hydration without a mismatch.
 */
export function createStore<T>(read: () => T, fallback: T) {
  let value: T | undefined
  const listeners = new Set<() => void>()
  const get = () => (value ??= read())

  return {
    get,
    set(next: T) {
      value = next
      listeners.forEach((notify) => notify())
    },
    use: () =>
      useSyncExternalStore(
        (notify) => {
          listeners.add(notify)
          return () => listeners.delete(notify)
        },
        get,
        () => fallback
      ),
  }
}
