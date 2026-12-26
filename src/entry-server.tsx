import { StrictMode } from "react"
import { prerenderToNodeStream } from "react-dom/static"
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from "react-router-dom"
import App from "@/App"
import { routes as appRoutes } from "@/presentation/router/routes"
import { PROJECTS } from "@/infrastructure/data/projects.data"
import { lastRenderedSeo } from "@/presentation/hooks/useSeo"

export { resolveSeo } from "@/presentation/hooks/useSeo"

/** Page component behind each indexable URL. */
const PAGES: Record<string, string> = {
  "/": "HomePage",
  "/projects": "ProjectsPage",
  ...Object.fromEntries(
    PROJECTS.map(({ slug }) => [`/projects/${slug}`, "ProjectPage"])
  ),
  "/experience": "ExperiencePage",
  "/stack": "StackPage",
  "/clients": "ClientsPage",
  "/contact": "ContactPage",
  "/cv": "CvPage",
  "/privacy": "PrivacyPage",
}

/** Drives both prerendering and the sitemap. */
export const routes = Object.keys(PAGES)

/** Source module of a page, as keyed in the Vite manifest. */
export function pageModule(url: string) {
  const name = PAGES[url]
  return `src/presentation/pages/${name}/${name}.tsx`
}

export async function render(url: string) {
  const handler = createStaticHandler(appRoutes)
  const context = await handler.query(new Request(`http://localhost${url}`))

  if (context instanceof Response) {
    throw context
  }

  const router = createStaticRouter(handler.dataRoutes, context)

  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <App>
        <StaticRouterProvider
          router={router}
          context={context}
          hydrate={false}
        />
      </App>
    </StrictMode>,
    // Never outline large boundaries: that needs an inline script the CSP blocks.
    { progressiveChunkSize: Number.POSITIVE_INFINITY }
  )

  const chunks: Buffer[] = []
  for await (const chunk of prelude) chunks.push(Buffer.from(chunk))
  const html = Buffer.concat(chunks).toString("utf-8")

  return { html, seo: lastRenderedSeo }
}
