/** Somewhere a technology was used: a project, a job, this site. */
export interface Place {
  readonly name: string
  readonly stack: readonly string[]
}

/** "React.js" and "React" are one technology; "SharePoint (SPFx)" is SPFx. */
const key = (name: string) =>
  (/\(([^)]+)\)/.exec(name)?.[1] ?? name).toLowerCase().replace(/\.js$/, "")

export function stackEvidence(
  technology: string,
  places: readonly Place[]
): string[] {
  const wanted = key(technology)
  const used = places.filter(({ stack }) =>
    stack.some((name) => key(name) === wanted)
  )
  return [...new Set(used.map(({ name }) => name))]
}
