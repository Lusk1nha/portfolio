/* eslint-disable react-refresh/only-export-components -- never hot reloaded */
import { type ReactNode, StrictMode } from "react"
import { prerenderToNodeStream } from "react-dom/static"
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from "react-router-dom"
import App from "@/App"
import { loadLocale, localeModule } from "@/infrastructure/content/loadLocale"
import {
  DEFAULT_LANGUAGE,
  HTML_LANG,
  LANGUAGES,
  languageBase,
  languageFromPath,
  OG_LOCALE,
  localizedPath,
} from "@/domain/value-objects/Language"
import { routes as appRoutes } from "@/presentation/router/routes"
import { INDEXABLE } from "@/presentation/router/indexable"
import { pageModule } from "@/presentation/router/pages"
import { lastRenderedSeo, resolveSeo } from "@/presentation/hooks/useSeo"
import { RedactorApp } from "@/presentation/redactor/RedactorApp"
import { DICTIONARIES as REDACTOR_WORDS } from "@/presentation/redactor/i18n"
import { DICTIONARIES as TRACER_WORDS } from "@/presentation/tracer/i18n"
import { TracerApp } from "@/presentation/tracer/TracerApp"

/** Every page in every language. Drives both prerendering and the sitemap. */
export const routes = [
  DEFAULT_LANGUAGE,
  ...LANGUAGES.filter((language) => language !== DEFAULT_LANGUAGE),
].flatMap((language) =>
  INDEXABLE.map(({ path, page }) => ({
    path,
    language,
    url: localizedPath(language, path),
    modules: [localeModule(language), pageModule(page)],
  }))
)

export { toCalendarDay } from "@/domain/value-objects/CalendarDay"
export { HTML_LANG, localeModule, OG_LOCALE }

async function toHtml(app: ReactNode) {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>{app}</StrictMode>,
    // Never outline large boundaries: that needs an inline script the CSP blocks.
    { progressiveChunkSize: Number.POSITIVE_INFINITY }
  )
  const chunks: Buffer[] = []
  for await (const chunk of prelude) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks).toString("utf-8")
}

export async function render(url: string, buildDay: string) {
  const language = languageFromPath(url)
  const handler = createStaticHandler(appRoutes, {
    basename: languageBase(language),
  })
  const locale = await loadLocale(language)
  const context = await handler.query(new Request(`http://localhost${url}`))

  if (context instanceof Response) {
    throw context
  }

  const router = createStaticRouter(handler.dataRoutes, context)

  const html = await toHtml(
    <App locale={locale} buildDay={buildDay}>
      <StaticRouterProvider router={router} context={context} hydrate={false} />
    </App>
  )

  if (!lastRenderedSeo) throw new Error(`${url} declares no metadata`)
  return { html, seo: lastRenderedSeo }
}

/** The tools: each one a document apart from the app, in every language. */
const TOOLS = {
  "limpa-log": { App: RedactorApp, words: REDACTOR_WORDS },
  rastro: { App: TracerApp, words: TRACER_WORDS },
}

type Tool = keyof typeof TOOLS

export const toolRoutes = (Object.keys(TOOLS) as Tool[]).flatMap((tool) =>
  LANGUAGES.map((language) => ({
    tool,
    language,
    url: localizedPath(language, `/${tool}`),
  }))
)

export async function renderTool({
  tool,
  language,
}: (typeof toolRoutes)[number]) {
  const { App, words } = TOOLS[tool]
  const { t } = await loadLocale(language)
  const { seoTitle, lead } = words[language]
  const seo = resolveSeo(
    { title: seoTitle, description: lead, path: `/${tool}`, image: tool },
    language,
    t
  )
  const html = await toHtml(<App initialLanguage={language} />)
  return { html, seo }
}
