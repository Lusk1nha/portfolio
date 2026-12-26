import type { LocalList, LocalText } from "@/domain/value-objects/LocalText"

export type ExperienceLevel = "intern" | "junior" | "mid" | "senior"

/** A measured result worth surfacing on its own, e.g. "~5x". */
export interface Outcome {
  readonly value: string
  readonly label: LocalText
}

/** A stretch between two jobs, shown so the timeline has no unexplained gap. */
export interface CareerInterlude {
  readonly id: string
  readonly startDate: string
  readonly endDate: string
  readonly title: LocalText
}

export interface Experience {
  readonly id: string
  readonly company: string
  readonly companyUrl?: string
  readonly role: LocalText
  readonly level: ExperienceLevel
  readonly startDate: string
  readonly endDate: string | null
  readonly location: LocalText
  readonly modality: LocalText
  readonly description: LocalText
  readonly highlights: LocalList
  readonly outcome?: Outcome
  readonly stack: string[]
}
