import type { IProjectRepository } from "@/domain/repositories/IProjectRepository"
import type { Project } from "@/domain/entities/Project"

export class GetProjectBySlug {
  constructor(private readonly repository: IProjectRepository) {}

  execute(slug: string): Project | null {
    return this.repository.getBySlug(slug)
  }
}
