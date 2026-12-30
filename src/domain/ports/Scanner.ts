import type { Finding } from "@/domain/redaction/finding"

/** Finds sensitive stretches of a text, without sending it anywhere. */
export interface Scanner {
  /** Sorted by start, never overlapping. `terms` are hidden too. */
  scan(text: string, terms: readonly string[]): Promise<Finding[]>
  dispose(): void
}
