import type { Scanner } from "@/domain/ports/Scanner"
import { expandEncodedBodies } from "@/domain/redaction/encodedBodies"
import { Redaction } from "@/domain/redaction/redaction"
import { sourceProblem, type SourceProblem } from "@/domain/redaction/source"

export type CleanProblem = SourceProblem | "engine"

export type CleanResult =
  | {
      readonly ok: true
      readonly redaction: Redaction
      /** Encoded bodies that were decoded to be examined. */
      readonly decoded: number
    }
  | { readonly ok: false; readonly problem: CleanProblem }

export class CleanText {
  private readonly scanner: Scanner

  constructor(scanner: Scanner) {
    this.scanner = scanner
  }

  async execute(
    text: string,
    terms: readonly string[] = []
  ): Promise<CleanResult> {
    const problem = sourceProblem(text)
    if (problem) return { ok: false, problem }
    try {
      const expanded = expandEncodedBodies(text)
      const findings = await this.scanner.scan(expanded.text, terms)
      const redaction = new Redaction(expanded.text, findings)
      return { ok: true, redaction, decoded: expanded.decoded }
    } catch {
      // Without the engine there is no partial answer worth trusting.
      return { ok: false, problem: "engine" }
    }
  }
}
