import { Link, useViewTransitionState } from "react-router-dom"
import type { Project } from "@/domain/entities/Project"
import { ProjectStatus } from "@/presentation/components/ui/ProjectStatus/ProjectStatus"
import { SHARED_TITLE } from "./sharedTitle"
import { DEMOS } from "./demoRegistry"
import { ProjectPreview } from "./ProjectPreview"

/** One project as a line of `ps aux`: name, honest status and stack. */
export function ProcessRow({
  project,
  selected,
  onSelect,
}: {
  project: Project
  selected: boolean
  onSelect: () => void
}) {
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
        className="selectable grid gap-x-4 gap-y-1 rounded-sm px-3 py-4 sm:grid-cols-[11rem_1fr]"
      >
        <span className="text-[13px] text-(--muted)">
          <ProjectStatus status={project.status} />
        </span>
        <span className="min-w-0">
          <h3
            id={`${project.slug}-name`}
            className="text-lg font-bold text-(--fg)"
            style={opening ? SHARED_TITLE : undefined}
          >
            {project.name}
          </h3>
          <p
            id={`${project.slug}-about`}
            className="mt-1 text-[14px] leading-relaxed text-(--muted)"
          >
            {project.tagline}
          </p>
          <p className="mt-2 text-[13px] text-(--muted)">
            {project.stack.join(" · ")}
          </p>
        </span>
      </Link>
      {/* Without a pointer to hover with, the demo sits under its line. */}
      {project.slug in DEMOS && (
        <div className="px-3 pt-1 pb-4 lg:hidden">
          <ProjectPreview project={project} />
        </div>
      )}
    </li>
  )
}
