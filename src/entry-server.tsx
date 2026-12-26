/* eslint-disable react-refresh/only-export-components -- never hot reloaded */
import { StrictMode } from "react"
import { prerenderToNodeStream } from "react-dom/static"
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from "react-router-dom"
import App from "@/App"
import {
  DEFAULT_LANGUAGE,
  HTML_LANG,
  LANGUAGES,
  languageBase,
  languageFromPath,
  localizedPath,
} from "@/domain/value-objects/Language"
import { routes as appRoutes } from "@/presentation/router/routes"
import { PROJECTS } from "@/infrastructure/data/projects.data"
import { lastRenderedSeo } from "@/presentation/hooks/useSeo"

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

/** Every page in every language. Drives both prerendering and the sitemap. */
export const routes = [
  DEFAULT_LANGUAGE,
  ...LANGUAGES.filter((language) => language !== DEFAULT_LANGUAGE),
].flatMap((language) =>
  Object.keys(PAGES).map((path) => ({
    path,
    language,
    url: localizedPath(language, path),
  }))
)

export { HTML_LANG }

/** Source module of a page, as keyed in the Vite manifest. */
export function pageModule(path: string) {
  const name = PAGES[path]
  return `src/presentation/pages/${name}/${name}.tsx`
}

export async function render(url: string) {
  const language = languageFromPath(url)
  const handler = createStaticHandler(appRoutes, {
    basename: languageBase(language),
  })
  const context = await handler.query(new Request(`http://localhost${url}`))

  if (context instanceof Response) {
    throw context
  }

  const router = createStaticRouter(handler.dataRoutes, context)

  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <App language={language}>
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

  if (!lastRenderedSeo) throw new Error(`${url} declares no metadata`)
  return { html, seo: lastRenderedSeo }
}
