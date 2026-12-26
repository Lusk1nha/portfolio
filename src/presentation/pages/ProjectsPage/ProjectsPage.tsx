import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { ProjectCard } from "@/presentation/components/ui/ProjectCard/ProjectCard"
import { ProjectFeature } from "@/presentation/components/ui/ProjectFeature/ProjectFeature"
import { ProjectLanguageBar } from "@/presentation/components/ui/ProjectLanguageBar/ProjectLanguageBar"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { useSeo } from "@/presentation/hooks/useSeo"
import { StaticProjectRepository } from "@/infrastructure/repositories/StaticProjectRepository"
import { GetAllProjects } from "@/application/use-cases/GetAllProjects"

const projects = new GetAllProjects(new StaticProjectRepository()).execute()

const languageData = Object.entries(
  projects.reduce<Record<string, number>>((acc, { language }) => {
    acc[language] = (acc[language] ?? 0) + 1
    return acc
  }, {})
)
  .map(([language, count]) => ({ language, count }))
  .sort((a, b) => b.count - a.count)

const GROUPS = (["professional", "personal"] as const).map((context) => {
  const [lead, ...rest] = projects.filter((p) => p.context === context)
  return { context, lead, rest }
})

export function ProjectsPage() {
  const { t } = useLanguage()

  useSeo({
    title: "Projects",
    localTitle: t.projects.title,
    description:
      "Projects by Lucas Pedro da Hora: the problem, what was built, the stack and the result, from the Workflow platform to open source tools in React, Rust and Tauri.",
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
          {GROUPS.map(({ context, lead, rest }, i) => (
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
            data={languageData}
          />
        </div>
      </div>
    </div>
  )
}
