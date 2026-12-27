import { useMemo } from "react"
import { GetAllProjects } from "@/application/use-cases/GetAllProjects"
import { GetExperiences } from "@/application/use-cases/GetExperiences"
import { StaticClientRepository } from "@/infrastructure/repositories/StaticClientRepository"
import { StaticExperienceRepository } from "@/infrastructure/repositories/StaticExperienceRepository"
import { StaticProjectRepository } from "@/infrastructure/repositories/StaticProjectRepository"
import { useLanguage } from "@/presentation/contexts/useLanguage"

/** Composition root of the content: wires repositories to the reader's locale. */
export function useCatalog() {
  const { content } = useLanguage()

  return useMemo(() => {
    const projects = new StaticProjectRepository(content)
    const experiences = new StaticExperienceRepository(content)
    return {
      projects: new GetAllProjects(projects).execute(),
      featuredProjects: projects.getFeatured(),
      experiences: new GetExperiences(experiences).execute(),
      interludes: experiences.getInterludes(),
      clients: new StaticClientRepository(content).getAll(),
    }
  }, [content])
}
