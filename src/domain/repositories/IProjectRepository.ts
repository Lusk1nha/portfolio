import type { Project } from "../entities/Project"

export interface IProjectRepository {
  getAll(): Project[]
  getFeatured(): Project[]
  getBySlug(slug: string): Project | null
}
