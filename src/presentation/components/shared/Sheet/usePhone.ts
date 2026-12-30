import { useSyncExternalStore } from "react"

const QUERY = "(max-width: 639px)"

function subscribe(changed: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener("change", changed)
  return () => media.removeEventListener("change", changed)
}

export const usePhone = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  )
