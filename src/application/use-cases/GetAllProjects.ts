import type { IProjectRepository } from "@/domain/repositories/IProjectRepository"
import type { Project } from "@/domain/entities/Project"

export class GetAllProjects {
  constructor(private readonly repository: IProjectRepository) {}

  execute(): Project[] {
    return this.repository.getAll()
  }
}
