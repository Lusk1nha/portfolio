/** A headline number and the signs around it, as in "~70%". */
export interface Figure {
  readonly prefix: string
  readonly value: number
  readonly suffix: string
}

export function parseFigure(text: string): Figure | null {
  const match = /^(\D*)(\d+)(\D*)$/.exec(text)
  if (!match) return null
  const [, prefix, value, suffix] = match
  return { prefix, value: Number(value), suffix }
}

/** The number shown at `progress` (0 to 1), easing out exponentially. */
export function countAt(target: number, progress: number): number {
  if (progress >= 1) return target
  return Math.round(target * (1 - 2 ** (-10 * Math.max(progress, 0))))
}
