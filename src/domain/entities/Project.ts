import type { Outcome } from "./Experience"

interface Text {
  readonly pt: string
  readonly en: string
}

export type ProjectStatus = "active" | "delivered" | "released" | "wip"

/** One row of the simplified architecture view. */
export interface ArchitectureLayer {
  readonly label: Text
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
  readonly tagline: Text
  readonly problem: Text
  readonly built: {
    readonly pt: readonly string[]
    readonly en: readonly string[]
  }
  readonly result: Text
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
