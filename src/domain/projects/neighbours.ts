/**
 * The cases before and after this one, wrapping around. Found by slug: two reads
 * of a catalogue need not return the same objects.
 */
export function neighbours<T extends { readonly slug: string }>(
  items: readonly T[],
  slug: string
): { previous: T; next: T } | null {
  const index = items.findIndex((item) => item.slug === slug)
  if (index < 0 || items.length < 2) return null
  return {
    previous: items[(index - 1 + items.length) % items.length],
    next: items[(index + 1) % items.length],
  }
}
