import { useCatalog } from "@/presentation/hooks/useCatalog"
import type { Project } from "@/domain/entities/Project"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { ProjectCard } from "@/presentation/components/ui/ProjectCard/ProjectCard"
import { ProjectFeature } from "@/presentation/components/ui/ProjectFeature/ProjectFeature"
import { ProjectLanguageBar } from "@/presentation/components/ui/ProjectLanguageBar/ProjectLanguageBar"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useSeo } from "@/presentation/hooks/useSeo"

const byLanguage = (projects: readonly Project[]) =>
  Object.entries(
    projects.reduce<Record<string, number>>((acc, { language }) => {
      acc[language] = (acc[language] ?? 0) + 1
      return acc
    }, {})
  )
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count)

const byContext = (projects: readonly Project[]) =>
  (["professional", "personal"] as const).map((context) => {
    const [lead, ...rest] = projects.filter((p) => p.context === context)
    return { context, lead, rest }
  })

export function ProjectsPage() {
  const { t } = useLanguage()
  const { projects } = useCatalog()

  useSeo({
    ...t.seo.projects,
    path: "/projects",
    image: "projects",
  })

  return (
    <div className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          as="h1"
          title={t.projects.title}
          subtitle={t.projects.subtitle}
        />

        <div className="space-y-16">
          {byContext(projects).map(({ context, lead, rest }, i) => (
            <section key={context} aria-labelledby={context}>
              <h2
                id={context}
                className="mb-5 flex items-center gap-4 text-lg font-bold text-(--fg)"
              >
                {t.projects.group[context]}
                <span aria-hidden className="h-px flex-1 bg-(--border)" />
                <span
                  aria-hidden
                  className="text-[13px] font-normal text-(--muted)"
                >
                  {rest.length + 1}
                </span>
              </h2>
              <div className="space-y-5">
                <ProjectFeature grouped project={lead} flip={i % 2 === 1} />
                <div
                  className={`grid gap-5 md:grid-cols-2 ${rest.length === 3 ? "lg:grid-cols-3" : ""}`}
                >
                  {rest.map((project) => (
                    <ProjectCard key={project.slug} grouped project={project} />
                  ))}
                </div>
              </div>
            </section>
          ))}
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
