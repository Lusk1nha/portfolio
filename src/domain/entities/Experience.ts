export type ExperienceLevel = "intern" | "junior" | "mid" | "senior"

export type ExperienceId =
  | "hub-brasil-senior"
  | "hub-brasil-mid"
  | "class-solutions-mid"
  | "class-solutions-junior"
  | "class-solutions-intern"

export type InterludeId = "study-2025"

/** A measured result worth surfacing on its own, e.g. "~5x". */
export interface Outcome {
  readonly value: string
  readonly label: string
}

export interface InterludeFacts {
  readonly id: InterludeId
  readonly startDate: string
  readonly endDate: string
}

/** A stretch between two jobs, shown so the timeline has no unexplained gap. */
export interface CareerInterlude extends InterludeFacts {
  readonly title: string
}

export interface ExperienceFacts {
  readonly id: ExperienceId
  readonly company: string
  readonly companyUrl?: string
  readonly level: ExperienceLevel
  readonly startDate: string
  readonly endDate: string | null
  readonly outcome?: string
  readonly stack: readonly string[]
}

export interface Experience extends Omit<ExperienceFacts, "outcome"> {
  readonly role: string
  readonly location: string
  readonly modality: string
  readonly description: string
  readonly highlights: readonly string[]
  readonly outcome?: Outcome
}
