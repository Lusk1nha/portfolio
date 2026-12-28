import type { SmoothScroll } from "./engine"

let current: SmoothScroll | null = null

export function registerScroll(scroll: SmoothScroll | null) {
  current = scroll
}

/** Holds the page still behind an overlay; returns how to let it go. */
export function pauseScroll() {
  current?.pause()
  return () => current?.resume()
}
