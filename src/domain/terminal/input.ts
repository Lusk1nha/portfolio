export function complete(input: string, names: readonly string[]): string[] {
  const prefix = input.toLowerCase()
  return prefix ? names.filter((name) => name.startsWith(prefix)) : []
}

/** `history` is newest first; index -1 is the line being written. */
export function recall(
  history: readonly string[],
  index: number,
  direction: "back" | "forward"
): { index: number; value: string } {
  const next =
    direction === "back"
      ? Math.min(index + 1, history.length - 1)
      : Math.max(index - 1, -1)
  return { index: next, value: history[next] ?? "" }
}
