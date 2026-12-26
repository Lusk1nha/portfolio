import { Link } from "react-router-dom"
import { ArrowRightIcon } from "@phosphor-icons/react"
import { ProjectStatus } from "@/presentation/components/ui/ProjectStatus/ProjectStatus"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { localText } from "@/domain/value-objects/LocalText"
import type { Project } from "@/domain/entities/Project"

interface ProjectCardProps {
  project: Project
  /** Shown under a heading that already says work or personal. */
  grouped?: boolean
}

/** Text-only card. Projects with something to show use ProjectFeature. */
export function ProjectCard({ project, grouped = false }: ProjectCardProps) {
  const { t, language } = useLanguage()
  const origin =
    project.company ??
    (grouped ? undefined : t.projects.context[project.context])

  return (
    <article className="lift group relative flex h-full flex-col rounded-md border border-(--border) bg-(--surface) p-5 sm:p-6">
      <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px] text-(--muted)">
        {origin && <span>{origin}</span>}
        <ProjectStatus status={project.status} />
      </p>

      <h3 className="mt-4 text-xl font-bold text-(--fg)">
        {/* The heading link stretches over the whole card. */}
        <Link
          to={`/projects/${project.slug}`}
          className="group-hover:text-(--accent) after:absolute after:inset-0"
        >
          {project.name}
        </Link>
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-(--fg)">
        {localText(project.tagline, language)}
      </p>
      <p className="mt-3 text-[14px] leading-relaxed text-(--muted)">
        {localText(project.result, language)}
      </p>

      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
        <p className="text-[13px] leading-relaxed text-(--muted)">
          {project.stack.join(" · ")}
        </p>
        <ArrowRightIcon
          size={18}
          aria-hidden
          className="mb-0.5 shrink-0 text-(--accent) transition-transform group-hover:translate-x-1"
        />
      </div>
    </article>
  )
}
