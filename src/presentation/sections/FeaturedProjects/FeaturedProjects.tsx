import { Link } from "react-router-dom"
import { ArrowRightIcon } from "@phosphor-icons/react"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { ProjectCard } from "@/presentation/components/ui/ProjectCard/ProjectCard"
import { ProjectFeature } from "@/presentation/components/ui/ProjectFeature/ProjectFeature"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { StaticProjectRepository } from "@/infrastructure/repositories/StaticProjectRepository"
import { GetFeaturedProjects } from "@/application/use-cases/GetFeaturedProjects"

const [work, product, ...others] = new GetFeaturedProjects(
  new StaticProjectRepository()
).execute()

export function FeaturedProjects() {
  const { t } = useLanguage()

  return (
    <section aria-labelledby="projects-title" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          id="projects-title"
          title={t.projects.featured_title}
          subtitle={t.projects.subtitle}
        />

        <div className="space-y-5">
          <ProjectFeature project={work} />
          <ProjectFeature project={product} flip />
          <div className="grid gap-5 md:grid-cols-2">
            {others.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>

        <Link
          to="/projects"
          className={buttonClass({ variant: "outline", className: "mt-8" })}
        >
          {t.projects.view_all}
          <ArrowRightIcon size={16} aria-hidden />
        </Link>
      </div>
    </section>
  )
}
