import type { Scanner } from "@/domain/ports/Scanner"
import { Redaction } from "@/domain/redaction/redaction"
import { sourceProblem, type SourceProblem } from "@/domain/redaction/source"

export type CleanProblem = SourceProblem | "engine"

export type CleanResult =
  | { readonly ok: true; readonly redaction: Redaction }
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
      const findings = await this.scanner.scan(text, terms)
      return { ok: true, redaction: new Redaction(text, findings) }
    } catch {
      // Without the engine there is no partial answer worth trusting.
      return { ok: false, problem: "engine" }
    }
  }
}
