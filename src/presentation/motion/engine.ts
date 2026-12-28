export interface SmoothScroll {
  pause(): void
  resume(): void
  destroy(): void
}

/**
 * What the interface asks of an animation library. No library type crosses this
 * line, so the library can be replaced, or never downloaded.
 */
export interface MotionEngine {
  /** Eases wheel scrolling until destroyed. */
  smoothScroll(): SmoothScroll
  /** Calls back on every frame of the shared clock; returns how to stop. */
  onFrame(callback: () => void): () => void
}
