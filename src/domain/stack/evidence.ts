import { uses } from "./technology"

/** Somewhere a technology was used: a project, a job, this site. */
export interface Place {
  readonly name: string
  readonly stack: readonly string[]
}

export function stackEvidence(
  technology: string,
  places: readonly Place[]
): string[] {
  const used = places.filter(({ stack }) => uses(stack, technology))
  return [...new Set(used.map(({ name }) => name))]
}
