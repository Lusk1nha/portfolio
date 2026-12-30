import type { ProjectSlug } from "@/domain/content/slugs"
import type { Outcome } from "./Experience"

export type ProjectStatus = "active" | "delivered" | "released" | "wip"

export type ProjectContext = "professional" | "personal"

/** How a layer is built, the same in every language. */
export interface LayerFacts {
  readonly nodes: readonly string[]
  /** Designed but not built yet; drawn apart. */
  readonly planned?: readonly string[]
  /** How it talks to the layer above. */
  readonly via?: string
  /** A side path off the main flow. */
  readonly branch?: boolean
}

/** One layer of the architecture view, with its words. */
export interface ArchitectureLayer extends LayerFacts {
  readonly label: string
  /** What the layer does, for someone who does not program. */
  readonly note: string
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
  /** Architecture, top to bottom. */
  readonly layers: readonly LayerFacts[]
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
