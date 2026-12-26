import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  DownloadSimpleIcon,
  GithubLogoIcon,
} from "@phosphor-icons/react"
import { ArchitectureDiagram } from "@/presentation/components/ui/ArchitectureDiagram/ArchitectureDiagram"
import { ProjectShot } from "@/presentation/components/ui/ProjectShot/ProjectShot"
import { Badge } from "@/presentation/components/ui/Badge/Badge"
import { Tag } from "@/presentation/components/ui/Tag/Tag"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { PROJECT_SHOTS } from "@/presentation/data/projectShots"
import { localText } from "@/domain/value-objects/LocalText"
import type { Project } from "@/domain/entities/Project"

interface ProjectCardProps {
  project: Project
  headingAs: "h2" | "h3"
  /** Spans the grid, with the preview beside the text on wide screens. */
  wide?: boolean
}

function Preview({ project }: { project: Project }) {
  const cover = PROJECT_SHOTS[project.slug]?.[0]
  return (
    <div className="flex h-full min-h-64 items-center justify-center overflow-hidden bg-(--bg) bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[18px_18px]">
      {cover ? (
        <ProjectShot
          shot={cover}
          sizes="(min-width: 768px) 560px, 100vw"
          className="mt-6 h-58 w-[88%] self-end rounded-t-md border border-b-0 border-(--border) object-cover object-top"
        />
      ) : (
        <div className="w-full max-w-md p-5">
          <ArchitectureDiagram layers={project.architecture} compact />
        </div>
      )}
    </div>
  )
}

export function ProjectCard({
  project,
  headingAs: Heading,
  wide = false,
}: ProjectCardProps) {
  const { t, language } = useLanguage()
  const { slug, links, outcome } = project
  const iconLink =
    "relative z-10 flex size-10 items-center justify-center rounded-sm border border-(--border) text-(--muted) transition-colors hover:border-(--accent) hover:text-(--accent)"

  return (
    <article
      className={`lift group relative flex h-full flex-col overflow-hidden rounded-sm border border-(--border) bg-(--surface) ${
        wide ? "md:col-span-2 lg:grid lg:grid-cols-2" : ""
      }`}
    >
      <div
        className={`flex flex-col border-(--border) ${wide ? "border-b lg:order-2 lg:border-b-0 lg:border-l" : "border-b"}`}
      >
        <div className="flex items-center gap-1.5 border-b border-(--border) bg-(--surface-2) px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-2 truncate text-[12px] text-(--muted)">
            ~/projects/{slug}
          </span>
        </div>
        <Preview project={project} />
      </div>

      <div className={`flex flex-1 flex-col p-5 ${wide ? "lg:p-8" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Heading className="text-lg font-bold text-(--fg)">
            {/* The heading link stretches over the whole card. */}
            <Link
              to={`/projects/${slug}`}
              className="group-hover:text-(--accent) after:absolute after:inset-0"
            >
              {project.name}
            </Link>
          </Heading>
          <Badge variant={project.status === "wip" ? "muted" : "success"}>
            {t.projects.status[project.status]}
          </Badge>
        </div>
        <p className="mt-1 text-[13px] text-(--muted)">
          {project.company ?? t.projects.context[project.context]}
        </p>

        <p className="mt-4 text-[14px] leading-relaxed text-(--fg)">
          {localText(project.tagline, language)}
        </p>

        {outcome ? (
          <p className="mt-5 flex items-baseline gap-3 border-l-2 border-(--accent) pl-4">
            <span className="text-3xl font-bold text-(--accent)">
              {outcome.value}
            </span>
            <span className="text-[14px] text-(--fg)">
              {localText(outcome.label, language)}
            </span>
          </p>
        ) : (
          <p className="mt-4 border-l-2 border-(--border) pl-4 text-[13px] leading-relaxed text-(--muted)">
            {localText(project.result, language)}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-1.5">
          {project.stack.slice(0, wide ? 7 : 5).map((tech) => (
            <Tag key={tech}>{tech}</Tag>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <span
            aria-hidden
            className="flex items-center gap-1.5 text-[13px] font-medium text-(--accent)"
          >
            {t.projects.read_case}
            <ArrowRightIcon
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </span>
          <span className="flex gap-2">
            {links.release && (
              <a
                href={links.release}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t.projects.view_release}: ${project.name}`}
                className={iconLink}
              >
                <DownloadSimpleIcon size={17} />
              </a>
            )}
            {links.repo && (
              <a
                href={links.repo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t.projects.view_github}: ${project.name}`}
                className={iconLink}
              >
                <GithubLogoIcon size={17} />
              </a>
            )}
          </span>
        </div>
      </div>
    </article>
  )
}
