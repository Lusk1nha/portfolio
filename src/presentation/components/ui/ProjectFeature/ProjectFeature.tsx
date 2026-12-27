import { Link, useViewTransitionState } from "react-router-dom"
import { SHARED_TITLE } from "@/presentation/components/projects/sharedTitle"
import {
  ArrowRightIcon,
  DownloadSimpleIcon,
  GithubLogoIcon,
} from "@phosphor-icons/react"
import { ArchitectureDiagram } from "@/presentation/components/ui/ArchitectureDiagram/ArchitectureDiagram"
import { ProjectShot } from "@/presentation/components/ui/ProjectShot/ProjectShot"
import { ProjectStatus } from "@/presentation/components/ui/ProjectStatus/ProjectStatus"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { PROJECT_SHOTS } from "@/presentation/data/projectShots"
import type { Project } from "@/domain/entities/Project"

interface ProjectFeatureProps {
  project: Project
  /** Puts the visual on the left on wide screens. */
  flip?: boolean
  /** Shown under a heading that already says work or personal. */
  grouped?: boolean
}

/** Full-width project: its screenshot, or its architecture when private. */
export function ProjectFeature({
  project,
  flip = false,
  grouped = false,
}: ProjectFeatureProps) {
  const { t, content } = useLanguage()
  const origin =
    project.company ??
    (grouped ? undefined : t.projects.context[project.context])
  const { slug, links, outcome } = project
  const cover = PROJECT_SHOTS[slug]?.[0]
  const path = `/projects/${slug}`
  const opening = useViewTransitionState(path)

  return (
    <article className="group relative overflow-hidden rounded-md border border-(--border) bg-(--surface) lg:grid lg:grid-cols-2">
      <div className="flex flex-col p-5 sm:p-8 lg:p-10">
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-(--muted)">
          {origin && <span>{origin}</span>}
          <ProjectStatus status={project.status} />
        </p>

        <h3
          style={opening ? SHARED_TITLE : undefined}
          className="mt-4 text-2xl leading-tight font-extrabold tracking-tight text-(--fg) sm:text-4xl"
        >
          <Link
            to={path}
            viewTransition
            className="selectable inline-flex min-h-11 items-center rounded-sm"
          >
            {project.name}
          </Link>
        </h3>
        <p className="mt-3 text-[15px] leading-relaxed text-(--muted) sm:text-[16px]">
          {project.tagline}
        </p>

        {outcome ? (
          <p className="mt-7 flex items-center gap-4">
            <span className="text-6xl leading-none font-extrabold tracking-tighter text-(--accent) sm:text-7xl">
              {outcome.value}
            </span>
            <span className="max-w-36 text-[15px] leading-snug text-(--fg)">
              {outcome.label}
            </span>
          </p>
        ) : (
          <p className="mt-5 text-[15px] leading-relaxed text-(--fg)">
            {project.result}
          </p>
        )}

        <p className="mt-6 text-[13px] leading-relaxed text-(--muted)">
          {project.stack.join(" · ")}
        </p>

        <div className="mt-auto flex flex-wrap gap-2.5 pt-8">
          <Link
            to={path}
            viewTransition
            aria-label={`${t.projects.read_case}: ${project.name}`}
            className={buttonClass()}
          >
            {t.projects.read_case}
            <ArrowRightIcon size={16} aria-hidden />
          </Link>
          {links.release && (
            <a
              href={links.release}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.projects.view_release}: ${project.name}`}
              className={buttonClass({ variant: "secondary" })}
            >
              <DownloadSimpleIcon size={17} aria-hidden />
              {t.projects.view_release}
            </a>
          )}
          {links.repo && (
            <a
              href={links.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`GitHub: ${project.name}`}
              className={buttonClass({ variant: "secondary" })}
            >
              <GithubLogoIcon size={17} aria-hidden />
              GitHub
            </a>
          )}
        </div>
      </div>

      <div
        className={`relative flex min-h-72 items-center overflow-hidden border-t border-(--border) bg-(--bg) lg:border-t-0 ${
          flip ? "lg:order-first lg:border-r" : "lg:border-l"
        }`}
      >
        {cover ? (
          <ProjectShot
            shot={cover}
            alt={content.projects[slug].shots![0]}
            sizes="(min-width: 1024px) 620px, 100vw"
            className={`mt-6 ml-6 w-full max-w-none self-start rounded-tl-lg border border-(--border) shadow-2xl sm:mt-10 sm:ml-10 lg:absolute lg:top-0 lg:h-full lg:w-auto ${
              flip ? "lg:right-10 lg:left-auto lg:ml-0 lg:rounded-tr-lg" : ""
            }`}
          />
        ) : (
          <div className="mx-auto w-full max-w-md p-5 sm:p-8">
            <ArchitectureDiagram layers={project.architecture} compact />
          </div>
        )}
      </div>
    </article>
  )
}
