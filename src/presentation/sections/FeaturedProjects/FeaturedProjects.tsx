import { Link } from "react-router-dom"
import { ArrowRightIcon } from "@phosphor-icons/react"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { ProjectCard } from "@/presentation/components/ui/ProjectCard/ProjectCard"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { StaticProjectRepository } from "@/infrastructure/repositories/StaticProjectRepository"
import { GetFeaturedProjects } from "@/application/use-cases/GetFeaturedProjects"

const featured = new GetFeaturedProjects(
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

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((project, i) => (
            <div
              key={project.slug}
              className={
                i === 0
                  ? "md:col-span-2 lg:col-span-3"
                  : i === 1
                    ? "md:col-span-2 lg:col-span-1"
                    : ""
              }
            >
              <ProjectCard project={project} headingAs="h3" wide={i === 0} />
            </div>
          ))}
        </div>

        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-1.5 py-2 text-[13px] text-(--accent) underline-offset-4 hover:underline"
        >
          {t.projects.view_all}
          <ArrowRightIcon size={13} aria-hidden />
        </Link>
      </div>
    </section>
  )
}
