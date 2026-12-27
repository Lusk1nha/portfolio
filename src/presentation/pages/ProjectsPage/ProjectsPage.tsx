import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import type { Project } from "@/domain/entities/Project"
import type { ProjectSlug } from "@/domain/content/slugs"
import { filterByStack, stackSlug, topStacks } from "@/domain/projects/filter"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { useHydrated } from "@/presentation/hooks/useHydrated"
import { useSeo } from "@/presentation/hooks/useSeo"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { PS_COLUMNS } from "@/presentation/components/projects/columns"
import { ProcessRow } from "@/presentation/components/projects/ProcessRow"
import { ProjectPreview } from "@/presentation/components/projects/ProjectPreview"
import { StackFilter } from "@/presentation/components/projects/StackFilter"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { ProjectLanguageBar } from "@/presentation/components/ui/ProjectLanguageBar/ProjectLanguageBar"

const byLanguage = (projects: readonly Project[]) =>
  Object.entries(
    projects.reduce<Record<string, number>>((acc, { language }) => {
      acc[language] = (acc[language] ?? 0) + 1
      return acc
    }, {})
  )
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count)

export function ProjectsPage() {
  const { t } = useLanguage()
  const { projects } = useCatalog()
  const [params] = useSearchParams()
  const hydrated = useHydrated()
  const [selected, setSelected] = useState<ProjectSlug | null>(null)

  useSeo({
    ...t.seo.projects,
    path: "/projects",
    image: "projects",
  })

  // The prerendered page lists everything; the filter applies after that.
  const stack = hydrated ? params.get("stack") : null
  const visible = filterByStack(projects, stack ?? "")
  const shown = visible.find((p) => p.slug === selected) ?? visible[0]
  const stacks = topStacks(projects, 8)

  return (
    <div className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          as="h1"
          title={t.projects.title}
          subtitle={t.projects.subtitle}
        />
        <StackFilter stacks={stacks} active={stack && stackSlug(stack)} />

        <p role="status" className="sr-only">
          {stack && `${visible.length} ${t.projects.title}`}
        </p>

        <div className="md:grid md:grid-cols-[minmax(0,1fr)_17rem] md:gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
          <div className="min-w-0">
            <p
              aria-hidden
              className={`${PS_COLUMNS} border-b border-(--border) px-2 pb-2 text-[13px] font-bold text-(--fg) max-sm:hidden`}
            >
              <span>PID</span>
              <span>USER</span>
              <span>STAT</span>
              <span>COMMAND</span>
            </p>
            {visible.length === 0 && (
              <p className="py-4 text-[15px] text-(--muted)">
                {t.projects.filter_empty}
              </p>
            )}
            <ul>
              {visible.map((project) => (
                <ProcessRow
                  key={project.slug}
                  project={project}
                  pid={projects.indexOf(project) + 1}
                  selected={project.slug === selected}
                  onSelect={() => setSelected(project.slug)}
                />
              ))}
            </ul>
          </div>

          {shown && (
            <aside aria-hidden className="hidden md:block">
              <div
                key={shown.slug}
                className="rise sticky top-24 rounded-md border border-(--border) bg-(--surface) p-4"
              >
                <p className="mb-3 text-[13px] font-bold text-(--fg)">
                  $ preview {shown.slug}
                </p>
                <ProjectPreview project={shown} />
              </div>
            </aside>
          )}
        </div>

        <div className="mt-16">
          <ProjectLanguageBar
            title={t.projects.language_chart}
            data={byLanguage(projects)}
          />
        </div>
      </div>
    </div>
  )
}
