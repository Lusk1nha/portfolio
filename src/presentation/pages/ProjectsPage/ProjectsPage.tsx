import { lazy } from "react"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { ProjectCard } from "@/presentation/components/ui/ProjectCard/ProjectCard"
import { WhenVisible } from "@/presentation/components/ui/WhenVisible/WhenVisible"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { useSeo } from "@/presentation/hooks/useSeo"
import { StaticProjectRepository } from "@/infrastructure/repositories/StaticProjectRepository"
import { GetAllProjects } from "@/application/use-cases/GetAllProjects"

const ProjectLanguageDonut = lazy(() =>
  import("@/presentation/components/ui/ProjectLanguageDonut/ProjectLanguageDonut").then(
    (m) => ({ default: m.ProjectLanguageDonut })
  )
)

const projects = new GetAllProjects(new StaticProjectRepository()).execute()

const languageData = Object.entries(
  projects.reduce<Record<string, number>>((acc, { language }) => {
    acc[language] = (acc[language] ?? 0) + 1
    return acc
  }, {})
)
  .map(([language, count]) => ({ language, count }))
  .sort((a, b) => b.count - a.count)

export function ProjectsPage() {
  useSeo({
    title: "Projects",
    description:
      "Projects by Lucas Pedro da Hora: the problem, what was built, the stack and the result, from the Workflow platform to open source tools in React, Rust and Tauri.",
    path: "/projects",
    image: "projects",
  })

  const { t } = useLanguage()

  return (
    <div className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          as="h1"
          title={t.projects.title}
          subtitle={t.projects.subtitle}
        />

        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((project, i) => (
            <div key={project.slug} className={i === 0 ? "md:col-span-2" : ""}>
              <ProjectCard project={project} headingAs="h2" wide={i === 0} />
            </div>
          ))}
        </div>

        <div className="mt-5 overflow-hidden rounded-sm border border-(--border) bg-(--surface)">
          <div className="flex items-center gap-1.5 border-b border-(--border) bg-(--surface-2) px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-2 text-[12px] text-(--muted)">
              {t.projects.language_chart}
            </span>
          </div>
          <div className="mx-auto max-w-md p-4">
            <WhenVisible height={180}>
              <ProjectLanguageDonut data={languageData} />
            </WhenVisible>
          </div>
        </div>
      </div>
    </div>
  )
}
