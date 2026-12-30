import type { ComponentType } from "react"
import type { PageId } from "@/domain/content/pages"
import { PROJECT_SLUGS } from "@/domain/content/slugs"

export interface PageDefinition {
  readonly id: PageId
  /** Without the language prefix; may hold route parameters. */
  readonly path: string
  /** Folder under presentation/pages, also the name of its export. */
  readonly component: string
  readonly load: () => Promise<ComponentType>
  /** Listed in the header, palette and terminal, labelled by t.nav[id]. */
  readonly nav?: boolean
  /** Concrete URLs behind a path with parameters. */
  readonly staticPaths?: () => readonly string[]
}

/**
 * Every indexable page. Routes, prerender, sitemap and navigation all derive
 * from this list, so a new page is one record here plus its content.
 */
export const PAGES: readonly PageDefinition[] = [
  {
    id: "home",
    path: "/",
    component: "HomePage",
    load: async () =>
      (await import("@/presentation/pages/HomePage/HomePage")).HomePage,
  },
  {
    id: "projects",
    path: "/projects",
    component: "ProjectsPage",
    nav: true,
    load: async () =>
      (await import("@/presentation/pages/ProjectsPage/ProjectsPage"))
        .ProjectsPage,
  },
  {
    id: "project",
    path: "/projects/:slug",
    component: "ProjectPage",
    staticPaths: () => PROJECT_SLUGS.map((slug) => `/projects/${slug}`),
    load: async () =>
      (await import("@/presentation/pages/ProjectPage/ProjectPage"))
        .ProjectPage,
  },
  {
    id: "experience",
    path: "/experience",
    component: "ExperiencePage",
    nav: true,
    load: async () =>
      (await import("@/presentation/pages/ExperiencePage/ExperiencePage"))
        .ExperiencePage,
  },
  {
    id: "stack",
    path: "/stack",
    component: "StackPage",
    nav: true,
    load: async () =>
      (await import("@/presentation/pages/StackPage/StackPage")).StackPage,
  },
  {
    id: "lab",
    path: "/lab",
    component: "LabPage",
    nav: true,
    load: async () =>
      (await import("@/presentation/pages/LabPage/LabPage")).LabPage,
  },
  {
    id: "tools",
    path: "/tools",
    component: "ToolsPage",
    nav: true,
    load: async () =>
      (await import("@/presentation/pages/ToolsPage/ToolsPage")).ToolsPage,
  },
  {
    id: "clients",
    path: "/clients",
    component: "ClientsPage",
    nav: true,
    load: async () =>
      (await import("@/presentation/pages/ClientsPage/ClientsPage"))
        .ClientsPage,
  },
  {
    id: "contact",
    path: "/contact",
    component: "ContactPage",
    nav: true,
    load: async () =>
      (await import("@/presentation/pages/ContactPage/ContactPage"))
        .ContactPage,
  },
  {
    id: "cv",
    path: "/cv",
    component: "CvPage",
    nav: true,
    load: async () =>
      (await import("@/presentation/pages/CvPage/CvPage")).CvPage,
  },
  {
    id: "privacy",
    path: "/privacy",
    component: "PrivacyPage",
    load: async () =>
      (await import("@/presentation/pages/PrivacyPage/PrivacyPage"))
        .PrivacyPage,
  },
]

export type NavPageId = Exclude<PageId, "project" | "privacy">

export const NAV_PAGES = PAGES.filter(
  (page) => page.nav
) as readonly (PageDefinition & { id: Exclude<NavPageId, "home"> })[]

/** Module of a page, as keyed in the Vite manifest. */
export function pageModule({ component }: PageDefinition): string {
  return `src/presentation/pages/${component}/${component}.tsx`
}
