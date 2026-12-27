interface Stacked {
  readonly stack: readonly string[]
}

/** "Node.js" becomes "nodejs", the form used in URLs and command flags. */
export function stackSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function filterByStack<T extends Stacked>(
  projects: readonly T[],
  query: string | null
): T[] {
  const wanted = query ? stackSlug(query) : ""
  if (!wanted) return [...projects]
  return projects.filter(({ stack }) =>
    stack.some((name) => stackSlug(name).startsWith(wanted))
  )
}

export function topStacks(
  projects: readonly Stacked[],
  limit: number
): string[] {
  const uses = new Map<string, number>()
  for (const name of projects.flatMap((p) => p.stack)) {
    uses.set(name, (uses.get(name) ?? 0) + 1)
  }
  return [...uses]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name]) => name)
}
