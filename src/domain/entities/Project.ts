import type { LocalList, LocalText } from "@/domain/value-objects/LocalText"
import type { Outcome } from "./Experience"

export type ProjectStatus = "active" | "delivered" | "released" | "wip"

/** One row of the simplified architecture view. */
export interface ArchitectureLayer {
  readonly label: LocalText
  readonly parts: readonly string[]
}

export interface ProjectLinks {
  readonly repo?: string
  readonly release?: string
  readonly demo?: string
}

export interface Project {
  readonly slug: string
  readonly name: string
  readonly tagline: LocalText
  readonly problem: LocalText
  readonly built: LocalList
  readonly result: LocalText
  readonly outcome?: Outcome
  readonly context: "professional" | "personal"
  /** Named only when the project belongs to a single employer. */
  readonly company?: string
  readonly status: ProjectStatus
  readonly featured: boolean
  readonly stack: readonly string[]
  readonly language: string
  readonly architecture: readonly ArchitectureLayer[]
  readonly links: ProjectLinks
}
