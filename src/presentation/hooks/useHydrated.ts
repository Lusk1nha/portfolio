import { useSyncExternalStore } from "react"

const never = () => () => {}

/** False on the server and during hydration, so both render the same page. */
export function useHydrated() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false
  )
}
