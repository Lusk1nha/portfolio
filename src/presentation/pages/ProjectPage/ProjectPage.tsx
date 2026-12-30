import { useCatalog } from "@/presentation/hooks/useCatalog"
import type { ReactNode } from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowLeftIcon,
  ArrowSquareOutIcon,
  CheckIcon,
  DownloadSimpleIcon,
  GithubLogoIcon,
} from "@phosphor-icons/react"
import { ArchitectureConsole } from "@/presentation/components/ui/ArchitectureDiagram/ArchitectureConsole"
import { ProjectShot } from "@/presentation/components/ui/ProjectShot/ProjectShot"
import { ProjectStatus } from "@/presentation/components/ui/ProjectStatus/ProjectStatus"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { NotFoundPage } from "@/presentation/pages/NotFoundPage/NotFoundPage"
import { SHARED_TITLE } from "@/presentation/components/projects/sharedTitle"
import { neighbours } from "@/domain/projects/neighbours"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { PERSON_REF, useSeo } from "@/presentation/hooks/useSeo"
import { PROJECT_SHOTS } from "@/presentation/data/projectShots"
import { type Language, localizedPath } from "@/domain/value-objects/Language"
import type { Translations } from "@/i18n/pt"
import { SITE } from "@/infrastructure/data/site.data"
import type { Project } from "@/domain/entities/Project"

export function ProjectPage() {
  const { slug = "" } = useParams()
  const project = useCatalog().projects.find((p) => p.slug === slug)
  return project ? <CaseStudy project={project} /> : <NotFoundPage />
}

function structuredData(project: Project, language: Language, t: Translations) {
  const link = (path: string) => `${SITE.url}${localizedPath(language, path)}`
  const url = link(`/projects/${project.slug}`)

  return [
    {
      "@type": project.links.repo ? "SoftwareSourceCode" : "CreativeWork",
      "@id": `${url}#project`,
      name: project.name,
      description: project.tagline,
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
        [t.seo.breadcrumb_home, link("/")],
        [t.projects.title, link("/projects")],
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
    <section>
      <h2 className="mb-5 text-xl font-bold text-(--fg) sm:text-2xl">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-(--border) py-3 lg:block">
      <dt className="shrink-0 text-[13px] text-(--muted)">{label}</dt>
      <dd className="text-right text-[14px] leading-relaxed text-(--fg) lg:mt-1 lg:text-left">
        {children}
      </dd>
    </div>
  )
}

function CaseStudy({ project }: { project: Project }) {
  const { t, language, content } = useLanguage()
  const { slug, name, links, outcome } = project
  const path = `/projects/${slug}`
  const { tagline } = project

  useSeo({
    title: `${name}: ${t.projects.case_study}`,
    description: t.seo.project
      .replace("{tagline}", tagline)
      .replace("{stack}", project.stack.slice(0, 4).join(", "))
      .replace("{role}", t.hero.title),
    path,
    image: slug,
    imageAlt: `${name}. ${tagline}`,
    jsonLd: structuredData(project, language, t),
  })

  const { projects: all } = useCatalog()
  const around = neighbours(all, slug)
  const siblings = around
    ? [
        { label: t.projects.previous, target: around.previous },
        { label: t.projects.next, target: around.next },
      ]
    : []
  const [cover, ...shots] = PROJECT_SHOTS[slug] ?? []

  const architecture = (
    <Block title={t.projects.architecture}>
      <ArchitectureConsole
        key={slug}
        name={slug}
        layers={project.architecture}
      />
      {!links.repo && (
        <p className="mt-4 text-[14px] leading-relaxed text-(--muted)">
          {t.projects.private_note}
        </p>
      )}
    </Block>
  )

  return (
    <article className="px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center text-[14px] sm:mb-10"
        >
          <Link
            to="/projects"
            viewTransition
            className="selectable inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-(--muted)"
          >
            <ArrowLeftIcon size={15} aria-hidden />
            ~/projects
          </Link>
          <span aria-current="page" className="text-(--fg)">
            /{slug}
          </span>
        </nav>

        <header className="rise">
          <h1
            style={SHARED_TITLE}
            className="text-4xl leading-[1.05] font-extrabold tracking-tighter text-balance text-(--fg) sm:text-6xl"
          >
            {name}
          </h1>
          <p className="mt-5 max-w-3xl text-[17px] leading-relaxed text-(--muted) sm:text-xl sm:leading-relaxed">
            {tagline}
          </p>
        </header>

        <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
          <aside className="lg:order-last">
            <div className="lg:sticky lg:top-24">
              {(links.demo || links.release || links.repo) && (
                <div className="mb-6 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
                  {links.demo && (
                    <a
                      href={links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClass({ size: "lg" })}
                    >
                      <ArrowSquareOutIcon size={18} aria-hidden />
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
                      <DownloadSimpleIcon size={18} aria-hidden />
                      {t.projects.view_release}
                    </a>
                  )}
                  {links.repo && (
                    <a
                      href={links.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClass({
                        size: "lg",
                        variant: "secondary",
                      })}
                    >
                      <GithubLogoIcon size={18} aria-hidden />
                      {t.projects.view_github}
                    </a>
                  )}
                </div>
              )}
              <dl className="border-t border-(--border)">
                <Fact label="Status">
                  <ProjectStatus status={project.status} />
                </Fact>
                <Fact label={t.projects.origin}>
                  {project.company ?? t.projects.context[project.context]}
                </Fact>
                <Fact label="Stack">{project.stack.join(" · ")}</Fact>
              </dl>
            </div>
          </aside>

          <div className="min-w-0 space-y-14">
            {cover && (
              <figure className="overflow-hidden rounded-lg border border-(--border) shadow-2xl">
                <ProjectShot
                  shot={cover}
                  alt={content.projects[slug].shots![0]}
                  priority
                  sizes="(min-width: 1024px) 800px, 100vw"
                  className="h-auto w-full"
                />
              </figure>
            )}

            {!cover && architecture}

            <Block title={t.projects.problem}>
              <p className="max-w-2xl text-[17px] leading-relaxed text-(--fg)">
                {project.problem}
              </p>
            </Block>

            <Block title={t.projects.result}>
              <div className="flex flex-col gap-4 rounded-md bg-(--accent)/10 p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-8">
                {outcome && (
                  <p className="text-7xl leading-none font-extrabold tracking-tighter text-(--accent)">
                    {outcome.value}
                  </p>
                )}
                <p className="text-[17px] leading-relaxed text-(--fg)">
                  {project.result}
                </p>
              </div>
            </Block>

            <Block title={t.projects.built}>
              <ul className="border-t border-(--border)">
                {project.built.map((item) => (
                  <li
                    key={item}
                    className="flex gap-4 border-b border-(--border) py-4 text-[15px] leading-relaxed text-(--fg)"
                  >
                    <CheckIcon
                      size={18}
                      weight="bold"
                      aria-hidden
                      className="mt-0.5 shrink-0 text-(--accent)"
                    />
                    <span className="max-w-2xl">{item}</span>
                  </li>
                ))}
              </ul>
            </Block>

            {cover && architecture}

            {shots.map((shot, i) => (
              <figure
                key={shot.fallback}
                className="overflow-hidden rounded-lg border border-(--border)"
              >
                <ProjectShot
                  shot={shot}
                  alt={content.projects[slug].shots![i + 1]}
                  sizes="(min-width: 1024px) 800px, 100vw"
                  className="h-auto w-full"
                />
              </figure>
            ))}
          </div>
        </div>

        <nav
          aria-label={t.projects.title}
          className="mt-16 grid gap-px overflow-hidden rounded-md border border-(--border) bg-(--border) sm:grid-cols-2"
        >
          {siblings.map(({ label, target }, i) => (
            <Link
              key={label}
              to={`/projects/${target.slug}`}
              viewTransition
              className={`selectable bg-(--surface) p-5 sm:p-6 ${
                i === 1 ? "order-first sm:order-none sm:text-right" : ""
              }`}
            >
              <span className="block text-[13px] text-(--muted)">{label}</span>
              <span className="mt-1 block text-lg font-bold text-(--fg)">
                {target.name}
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </article>
  )
}
