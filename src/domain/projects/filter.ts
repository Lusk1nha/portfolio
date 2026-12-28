import { stackSlug, uses } from "../stack/technology"

export { stackSlug }

interface Stacked {
  readonly stack: readonly string[]
}

export function filterByStack<T extends Stacked>(
  projects: readonly T[],
  query: string | null
): T[] {
  const wanted = query ? stackSlug(query) : ""
  if (!wanted) return [...projects]
  // A full name matches as everywhere else. A shortened one, as typed in
  // `projects --nest`, is only tried when no project has it in full.
  const exact = projects.filter(({ stack }) => uses(stack, query!))
  if (exact.length > 0) return exact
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
