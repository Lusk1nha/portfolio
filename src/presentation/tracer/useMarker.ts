import { useSyncExternalStore } from "react"
import { createMarker, isMarker } from "@/domain/trace/marker"

const KEY = "rastro:marker"
let marker: string | null = null

/**
 * The same one on every visit of this browser: the recording may come back
 * after the page was closed, and another marker would find nothing in it.
 */
function read(): string {
  if (marker) return marker
  try {
    const kept = localStorage.getItem(KEY)
    if (kept && isMarker(kept)) return (marker = kept)
  } catch {
    // Storage may be off: the marker then lasts as long as the page.
  }
  marker = createMarker((length) =>
    crypto.getRandomValues(new Uint8Array(length))
  )
  try {
    localStorage.setItem(KEY, marker)
  } catch {
    // As above.
  }
  return marker
}

const never = () => () => {}

/** Null in the prerendered page, which cannot hold anybody's marker. */
export const useMarker = () => useSyncExternalStore(never, read, () => null)
