import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { Heading } from "./Heading"
import type { PanelProps } from "./panels"

export function ProjectsPanel({
  colors,
  pointed,
  chosen,
  onPoint,
  onChoose,
}: PanelProps) {
  const { t } = useLanguage()
  const { projects } = useCatalog()
  const list = useRef<HTMLUListElement>(null)

  // Chosen in the picture, the project is up here: bring its row along.
  useEffect(() => {
    if (chosen === null) return
    list.current?.children[chosen]?.scrollIntoView({ block: "nearest" })
  }, [chosen])

  return (
    <>
      <Heading command={t.projects.subtitle}>{t.projects.title}</Heading>
      <ul ref={list} className="im-list">
        {projects.map((project, i) => {
          const open = i === chosen
          return (
            <li key={project.slug}>
              <button
                type="button"
                className="im-row"
                data-pointed={i === pointed}
                onPointerEnter={() => onPoint(i)}
                onPointerLeave={() => onPoint(null)}
                onFocus={() => onPoint(i)}
                onBlur={() => onPoint(null)}
                aria-expanded={open}
                aria-controls={open ? `im-${project.slug}` : undefined}
                onClick={() => onChoose(open ? null : i)}
              >
                <span
                  aria-hidden
                  className="im-dot"
                  style={{ background: colors[i] }}
                />
                <span className="im-name">{project.name}</span>
                <span className="im-note">
                  {t.projects.status[project.status]}
                </span>
              </button>
              {open && (
                <div id={`im-${project.slug}`} className="im-details">
                  <p>{project.tagline}</p>
                  {project.outcome && (
                    <p className="im-accent">
                      {project.outcome.value} {project.outcome.label}
                    </p>
                  )}
                  <p className="im-note">{project.stack.join(" · ")}</p>
                  {/* Takes the place of this mode in the history, so that
                      going back leads to the page as it was. */}
                  <Link
                    to={`/projects/${project.slug}`}
                    replace
                    className="im-action"
                  >
                    {t.projects.read_case} →
                  </Link>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
