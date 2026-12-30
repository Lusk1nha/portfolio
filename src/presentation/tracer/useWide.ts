import { useSyncExternalStore } from "react"

const QUERY = "(min-width: 1024px)"

function subscribe(changed: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener("change", changed)
  return () => media.removeEventListener("change", changed)
}

/** Whether the detail fits beside the list, instead of inside it. */
export const useWide = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  )
