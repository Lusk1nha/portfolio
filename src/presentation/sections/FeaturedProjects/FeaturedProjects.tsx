import { useCatalog } from "@/presentation/hooks/useCatalog"
import { Link } from "react-router-dom"
import { ArrowRightIcon } from "@phosphor-icons/react"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { ProjectFeature } from "@/presentation/components/ui/ProjectFeature/ProjectFeature"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { useLanguage } from "@/presentation/contexts/useLanguage"

export function FeaturedProjects() {
  const { t } = useLanguage()
  const [work, ...others] = useCatalog().featuredProjects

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
          {others.map((project, i) => (
            <ProjectFeature
              key={project.slug}
              project={project}
              flip={i % 2 === 0}
            />
          ))}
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
