/**
 * What the interface asks of an animation library. No library type crosses this
 * line, so the library can be replaced, or never downloaded.
 */
export interface MotionEngine {
  /** Eases wheel scrolling until the returned function is called. */
  smoothScroll(): () => void
}
