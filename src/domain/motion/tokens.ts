/**
 * The closed vocabulary of motion. index.css declares the same values for CSS,
 * and a test keeps the two equal.
 */
export const MOTION = {
  /** Selection is the signature gesture: close to a hard cut. */
  select: 60,
  fast: 120,
  base: 200,
  slow: 360,
  route: 450,
  count: 900,
  stagger: 50,
  revealDistance: 14,
  /** Terminal typing, per character. */
  keystroke: 32,
} as const

export const EASE = {
  reveal: "expo.out",
  route: "expo.inOut",
  blink: "steps(1)",
} as const
