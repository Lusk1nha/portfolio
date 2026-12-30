/** Beyond this the tab would struggle to hold the text twice. */
export const MAX_LENGTH = 20 * 1024 * 1024

export type SourceProblem = "empty" | "too-large" | "binary"

/** Why a text cannot be cleaned, or `null` when it can. */
export function sourceProblem(text: string): SourceProblem | null {
  if (!text.trim()) return "empty"
  if (text.length > MAX_LENGTH) return "too-large"
  if (text.slice(0, 4096).includes("\u0000")) return "binary"
  return null
}

/** "acme, internal.example.com": short pieces would hide half of the text. */
export function parseTerms(input: string): string[] {
  return input
    .split(",")
    .map((term) => term.trim())
    .filter((term) => term.length > 2)
}
