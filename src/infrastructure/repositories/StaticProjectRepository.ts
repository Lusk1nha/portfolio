import type { IProjectRepository } from "@/domain/repositories/IProjectRepository"
import type { Project, ProjectFacts } from "@/domain/entities/Project"
import type { Content } from "../content/types"
import { PROJECTS } from "../data/projects.data"

export class StaticProjectRepository implements IProjectRepository {
  private readonly projects: Project[]

  constructor(content: Content) {
    this.projects = PROJECTS.map((facts) => localize(facts, content))
  }

  getAll(): Project[] {
    return this.projects
  }

  getFeatured(): Project[] {
    return this.projects.filter((p) => p.featured)
  }

  getBySlug(slug: string): Project | null {
    return this.projects.find((p) => p.slug === slug) ?? null
  }
}

function localize(
  { outcome, layers, ...facts }: ProjectFacts,
  content: Content
): Project {
  const text = content.projects[facts.slug]
  return {
    ...facts,
    tagline: text.tagline,
    problem: text.problem,
    built: text.built,
    result: text.result,
    outcome: outcome ? { value: outcome, label: text.outcome! } : undefined,
    architecture: layers.map((layer, i) => {
      const [label, note] = text.layers[i]
      return { ...layer, label, note }
    }),
  }
}
