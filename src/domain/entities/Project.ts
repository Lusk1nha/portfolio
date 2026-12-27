import type { ProjectSlug } from "@/domain/content/slugs"
import type { Outcome } from "./Experience"

export type ProjectStatus = "active" | "delivered" | "released" | "wip"

export type ProjectContext = "professional" | "personal"

/** One row of the simplified architecture view. */
export interface ArchitectureLayer {
  readonly label: string
  readonly parts: readonly string[]
}

export interface ProjectLinks {
  readonly repo?: string
  readonly release?: string
  readonly demo?: string
}

/** What is true of a project in every language. */
export interface ProjectFacts {
  readonly slug: ProjectSlug
  readonly name: string
  readonly context: ProjectContext
  /** Named only when the project belongs to a single employer. */
  readonly company?: string
  readonly status: ProjectStatus
  readonly featured: boolean
  readonly stack: readonly string[]
  readonly language: string
  readonly outcome?: string
  /** Parts of each architecture layer, top to bottom. */
  readonly layers: readonly (readonly string[])[]
  readonly links: ProjectLinks
}

export interface Project extends Omit<ProjectFacts, "outcome" | "layers"> {
  readonly tagline: string
  readonly problem: string
  readonly built: readonly string[]
  readonly result: string
  readonly outcome?: Outcome
  readonly architecture: readonly ArchitectureLayer[]
}
