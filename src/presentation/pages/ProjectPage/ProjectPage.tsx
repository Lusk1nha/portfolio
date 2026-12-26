import type { ReactNode } from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowSquareOutIcon,
  DownloadSimpleIcon,
  GithubLogoIcon,
} from "@phosphor-icons/react"
import { ArchitectureDiagram } from "@/presentation/components/ui/ArchitectureDiagram/ArchitectureDiagram"
import { ProjectShot } from "@/presentation/components/ui/ProjectShot/ProjectShot"
import { Badge } from "@/presentation/components/ui/Badge/Badge"
import { Tag } from "@/presentation/components/ui/Tag/Tag"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { NotFoundPage } from "@/presentation/pages/NotFoundPage/NotFoundPage"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { PERSON_REF, useSeo } from "@/presentation/hooks/useSeo"
import { PROJECT_SHOTS } from "@/presentation/data/projectShots"
import { localText, localTextArray } from "@/domain/value-objects/LocalText"
import { SITE } from "@/infrastructure/data/site.data"
import { StaticProjectRepository } from "@/infrastructure/repositories/StaticProjectRepository"
import { GetAllProjects } from "@/application/use-cases/GetAllProjects"
import { GetProjectBySlug } from "@/application/use-cases/GetProjectBySlug"
import type { Project } from "@/domain/entities/Project"

const repository = new StaticProjectRepository()
const getAllProjects = new GetAllProjects(repository)
const getProjectBySlug = new GetProjectBySlug(repository)

export function ProjectPage() {
  const { slug = "" } = useParams()
  const project = getProjectBySlug.execute(slug)
  return project ? <CaseStudy project={project} /> : <NotFoundPage />
}

function structuredData(project: Project, url: string) {
  return [
    {
      "@type": project.links.repo ? "SoftwareSourceCode" : "CreativeWork",
      "@id": `${url}#project`,
      name: project.name,
      description: project.tagline.en,
      url,
      image: `${SITE.url}/og/${project.slug}.png`,
      [project.context === "professional" ? "contributor" : "author"]:
        PERSON_REF,
      keywords: project.stack.join(", "),
      ...(project.links.repo && {
        codeRepository: project.links.repo,
        programmingLanguage: project.language,
      }),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Home", `${SITE.url}/`],
        ["Projects", `${SITE.url}/projects`],
        [project.name, url],
      ].map(([name, item], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item,
      })),
    },
  ]
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-(--border) pt-8">
      <h2 className="mb-4 text-lg font-bold text-(--fg)">
        <span aria-hidden className="text-(--accent)">
          ##
        </span>{" "}
        {title}
      </h2>
      {children}
    </section>
  )
}

function CaseStudy({ project }: { project: Project }) {
  const { t, language } = useLanguage()
  const { slug, name, links, outcome } = project
  const path = `/projects/${slug}`

  useSeo({
    title: `${name}: case study`,
    description: `${project.tagline.en} Built with ${project.stack.slice(0, 4).join(", ")} by ${SITE.name}, ${SITE.role}.`,
    path,
    image: slug,
    imageAlt: `${name}. ${project.tagline.en}`,
    jsonLd: structuredData(project, `${SITE.url}${path}`),
  })

  const all = getAllProjects.execute()
  const next = all[(all.indexOf(project) + 1) % all.length]
  const shots = PROJECT_SHOTS[slug] ?? []

  return (
    <article className="px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-4xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center text-[13px]"
        >
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 py-2 text-(--muted) hover:text-(--accent)"
          >
            <ArrowLeftIcon size={14} aria-hidden />
            ~/projects
          </Link>
          <span aria-current="page" className="text-(--fg)">
            /{slug}
          </span>
        </nav>

        <header className="rise">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge variant={project.status === "wip" ? "muted" : "success"}>
              {t.projects.status[project.status]}
            </Badge>
            <Badge variant="muted">
              {project.company ?? t.projects.context[project.context]}
            </Badge>
          </div>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-(--fg) sm:text-5xl">
            {name}
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-(--muted) sm:text-lg sm:leading-relaxed">
            {localText(project.tagline, language)}
          </p>
          <ul
            aria-label={t.stack.title}
            className="mt-6 flex flex-wrap gap-1.5"
          >
            {project.stack.map((tech) => (
              <li key={tech}>
                <Tag variant="accent">{tech}</Tag>
              </li>
            ))}
          </ul>
          {(links.demo || links.release || links.repo) && (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {links.demo && (
                <a
                  href={links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ size: "lg" })}
                >
                  <ArrowSquareOutIcon size={17} aria-hidden />
                  {t.projects.view_demo}
                </a>
              )}
              {links.release && (
                <a
                  href={links.release}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ size: "lg" })}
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
                  className={buttonClass({ size: "lg", variant: "outline" })}
                >
                  <GithubLogoIcon size={17} aria-hidden />
                  {t.projects.view_github}
                </a>
              )}
            </div>
          )}
        </header>

        {shots[0] && (
          <figure className="mt-10 overflow-hidden rounded-md border border-(--border)">
            <ProjectShot
              shot={shots[0]}
              priority
              sizes="(min-width: 896px) 848px, 100vw"
              className="h-auto w-full"
            />
          </figure>
        )}

        <div className="mt-12 space-y-10">
          <Block title={t.projects.problem}>
            <p className="max-w-2xl text-[15px] leading-relaxed text-(--muted)">
              {localText(project.problem, language)}
            </p>
          </Block>

          <Block title={t.projects.built}>
            <ul className="max-w-3xl space-y-3">
              {localTextArray(project.built, language).map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-[15px] leading-relaxed text-(--muted)"
                >
                  <span aria-hidden className="shrink-0 text-(--accent)">
                    ▸
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Block>

          <Block title={t.projects.result}>
            <div className="flex flex-col gap-3 rounded-sm border border-l-2 border-(--border) border-l-(--accent) bg-(--surface) p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
              {outcome && (
                <p className="text-5xl font-extrabold text-(--accent)">
                  {outcome.value}
                </p>
              )}
              <p className="text-[15px] leading-relaxed text-(--fg)">
                {localText(project.result, language)}
              </p>
            </div>
          </Block>

          <Block title={t.projects.architecture}>
            <ArchitectureDiagram layers={project.architecture} />
            {!links.repo && (
              <p className="mt-4 text-[13px] text-(--muted)">
                {t.projects.private_note}
              </p>
            )}
          </Block>

          {shots.slice(1).map((shot) => (
            <figure
              key={shot.fallback}
              className="overflow-hidden rounded-md border border-(--border)"
            >
              <ProjectShot
                shot={shot}
                sizes="(min-width: 896px) 848px, 100vw"
                className="h-auto w-full"
              />
            </figure>
          ))}
        </div>

        <Link
          to={`/projects/${next.slug}`}
          className="lift group mt-14 flex items-center justify-between gap-4 rounded-sm border border-(--border) bg-(--surface) p-5"
        >
          <span>
            <span className="block text-[13px] text-(--muted)">
              {t.projects.next}
            </span>
            <span className="text-[16px] font-bold text-(--fg)">
              {next.name}
            </span>
          </span>
          <ArrowRightIcon
            size={20}
            aria-hidden
            className="shrink-0 text-(--accent) transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>
    </article>
  )
}
