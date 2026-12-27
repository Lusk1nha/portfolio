import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import type { Project } from "@/domain/entities/Project"
import type { ProjectSlug } from "@/domain/content/slugs"
import { filterByStack, stackSlug, topStacks } from "@/domain/projects/filter"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { useHydrated } from "@/presentation/hooks/useHydrated"
import { useSeo } from "@/presentation/hooks/useSeo"
import { useLanguage } from "@/presentation/contexts/useLanguage"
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

const CONTEXTS = ["professional", "personal"] as const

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

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
          <div className="space-y-10">
            {visible.length === 0 && (
              <p className="text-[15px] text-(--muted)">
                {t.projects.filter_empty}
              </p>
            )}
            {CONTEXTS.map((context) => {
              const rows = visible.filter((p) => p.context === context)
              if (rows.length === 0) return null
              return (
                <section key={context} aria-labelledby={context}>
                  <h2
                    id={context}
                    className="border-b border-(--border) pb-3 text-lg font-bold text-(--fg)"
                  >
                    {t.projects.group[context]}
                  </h2>
                  <ul>
                    {rows.map((project) => (
                      <ProcessRow
                        key={project.slug}
                        project={project}
                        selected={project.slug === selected}
                        onSelect={() => setSelected(project.slug)}
                      />
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>

          {shown && (
            <aside aria-hidden className="hidden lg:block">
              <div
                key={shown.slug}
                className="rise sticky top-24 rounded-md border border-(--border) bg-(--surface) p-5"
              >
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
