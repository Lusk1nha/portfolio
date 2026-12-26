import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  GithubLogoIcon,
  StarIcon,
  GitForkIcon,
  ArrowSquareOutIcon,
} from "@phosphor-icons/react"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { Card } from "@/presentation/components/ui/Card/Card"
import { Tag } from "@/presentation/components/ui/Tag/Tag"
import { Badge } from "@/presentation/components/ui/Badge/Badge"
import { buttonClass } from "@/presentation/components/ui/Button/Button"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { localText } from "@/domain/value-objects/LocalText"
import { LOCAL_PROJECTS } from "@/infrastructure/data/projects.data"
import { StaticProjectRepository } from "@/infrastructure/repositories/StaticProjectRepository"
import { GetFeaturedProjects } from "@/application/use-cases/GetFeaturedProjects"
import type { Project } from "@/domain/entities/Project"

const repository = new StaticProjectRepository()
const getFeaturedProjects = new GetFeaturedProjects(repository)

export function FeaturedProjects() {
  const { t, language } = useLanguage()
  const [projects, setProjects] = useState<Project[]>(
    LOCAL_PROJECTS.filter((p) => p.featured).slice(0, 6)
  )
  useEffect(() => {
    getFeaturedProjects.execute().then((p) => {
      setProjects(p.slice(0, 6))
    })
  }, [])

  return (
    <section className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between">
          <SectionTitle
            title={t.projects.featured_title}
            subtitle={t.projects.subtitle}
            className="mb-0"
          />
          <Link
            to="/projects"
            className="mb-10 hidden items-center gap-1 text-[13px] text-(--muted) transition-colors hover:text-(--accent) sm:flex"
          >
            {t.projects.view_all}
            <ArrowRightIcon size={11} />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div key={project.id}>
              <Card hover className="flex h-full flex-col p-5">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="text-[15px] leading-snug font-semibold text-(--fg)">
                    {project.name}
                  </h3>
                  <div className="flex shrink-0 items-center gap-1">
                    <Badge variant="muted" className="text-[12px]">
                      {t.projects.status[project.status]}
                    </Badge>
                  </div>
                </div>

                <p className="mb-4 flex-1 text-[13px] leading-relaxed text-(--muted)">
                  {localText(project.description, language)}
                </p>

                {project.stack.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1">
                    {project.stack.slice(0, 4).map((tech) => (
                      <Tag key={tech}>{tech}</Tag>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-(--border) pt-3">
                  {project.stars !== undefined ||
                  project.forks !== undefined ? (
                    <div className="flex items-center gap-3 text-[12px] text-(--muted)">
                      {project.stars !== undefined && (
                        <span className="flex items-center gap-1">
                          <StarIcon size={10} />
                          {project.stars}
                        </span>
                      )}
                      {project.forks !== undefined && (
                        <span className="flex items-center gap-1">
                          <GitForkIcon size={10} />
                          {project.forks}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[12px] text-(--muted)">
                      {t.projects.source[project.source]}
                    </span>
                  )}

                  <div className="flex gap-1.5">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-6 items-center justify-center rounded-sm border border-(--border) text-(--muted) transition-all hover:border-(--accent)/50 hover:text-(--accent)"
                        aria-label={t.projects.view_github}
                      >
                        <GithubLogoIcon size={11} />
                      </a>
                    )}
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-6 items-center justify-center rounded-sm border border-(--border) text-(--muted) transition-all hover:border-(--accent)/50 hover:text-(--accent)"
                        aria-label={t.projects.view_demo}
                      >
                        <ArrowSquareOutIcon size={11} />
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-center sm:hidden">
          <Link
            to="/projects"
            className={buttonClass({ variant: "ghost", size: "sm" })}
          >
            {t.projects.view_all}
            <ArrowRightIcon size={12} />
          </Link>
        </div>
      </div>
    </section>
  )
}
