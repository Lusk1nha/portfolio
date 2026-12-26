import type { IProjectRepository } from "@/domain/repositories/IProjectRepository"
import type { Project } from "@/domain/entities/Project"
import { PROJECTS } from "../data/projects.data"

export class StaticProjectRepository implements IProjectRepository {
  getAll(): Project[] {
    return PROJECTS
  }

  getFeatured(): Project[] {
    return PROJECTS.filter((p) => p.featured)
  }

  getBySlug(slug: string): Project | null {
    return PROJECTS.find((p) => p.slug === slug) ?? null
  }
}
