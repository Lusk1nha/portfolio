export type ExperienceLevel = "intern" | "junior" | "mid" | "senior"

/** A measured result worth surfacing on its own, e.g. "~5x". */
export interface Outcome {
  readonly value: string
  readonly label: { pt: string; en: string }
}

/** A stretch between two jobs, shown so the timeline has no unexplained gap. */
export interface CareerInterlude {
  readonly id: string
  readonly startDate: string
  readonly endDate: string
  readonly title: { pt: string; en: string }
}

export interface Experience {
  readonly id: string
  readonly company: string
  readonly companyUrl?: string
  readonly role: { pt: string; en: string }
  readonly level: ExperienceLevel
  readonly startDate: string
  readonly endDate: string | null
  readonly location: { pt: string; en: string }
  readonly modality: { pt: string; en: string }
  readonly description: { pt: string; en: string }
  readonly highlights: { pt: string[]; en: string[] }
  readonly outcome?: Outcome
  readonly stack: string[]
}
