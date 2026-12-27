import { Link, useViewTransitionState } from "react-router-dom"
import type { Project, ProjectStatus } from "@/domain/entities/Project"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { ProjectStatus as Status } from "@/presentation/components/ui/ProjectStatus/ProjectStatus"
import { PS_COLUMNS } from "./columns"
import { DEMOS } from "./demoRegistry"
import { ProjectPreview } from "./ProjectPreview"
import { SHARED_TITLE } from "./sharedTitle"

/** The letter `ps` would print in STAT, beside the status in words. */
const STAT: Record<ProjectStatus, string> = {
  active: "R",
  released: "P",
  delivered: "S",
  wip: "W",
}

/** One project as a process: PID, USER (work or personal), STAT and command. */
export function ProcessRow({
  project,
  pid,
  selected,
  onSelect,
}: {
  project: Project
  /** Its place in the full catalogue, so filtering keeps it. */
  pid: number
  selected: boolean
  onSelect: () => void
}) {
  const { t } = useLanguage()
  const path = `/projects/${project.slug}`
  const opening = useViewTransitionState(path)

  return (
    <li className="border-b border-(--border)">
      <Link
        to={path}
        viewTransition
        data-selected={selected}
        aria-labelledby={`${project.slug}-name`}
        aria-describedby={`${project.slug}-about`}
        onPointerEnter={onSelect}
        onFocus={onSelect}
        className={`selectable ${PS_COLUMNS} rounded-sm px-2 py-3`}
      >
        <span className="text-[13px] text-(--muted) tabular-nums">
          {String(pid).padStart(3, "0")}
        </span>
        <span className="text-[13px] text-(--muted)">
          {t.projects.user[project.context]}
        </span>
        <span className="flex items-start gap-2 text-[13px] text-(--muted)">
          <span aria-hidden>{STAT[project.status]}</span>
          <Status status={project.status} />
        </span>
        {/* On a phone the command takes its own line under the columns. */}
        <span className="col-span-full mt-2 min-w-0 sm:col-span-1 sm:mt-0">
          <h2
            id={`${project.slug}-name`}
            className="text-[16px] leading-tight font-bold text-(--fg)"
            style={opening ? SHARED_TITLE : undefined}
          >
            {project.name}
          </h2>
          <p
            id={`${project.slug}-about`}
            className="mt-1 text-[13px] leading-relaxed text-(--muted)"
          >
            {project.tagline}
          </p>
          <p className="mt-1 text-[13px] text-(--muted)">
            {project.stack.join(" · ")}
          </p>
        </span>
      </Link>
      {/* Without room for the side panel, the preview sits under its line. */}
      {(project.featured || project.slug in DEMOS) && (
        <div className="max-w-sm px-2 pt-1 pb-4 md:hidden">
          <ProjectPreview project={project} />
        </div>
      )}
    </li>
  )
}
