/* eslint-disable react-refresh/only-export-components -- never hot reloaded */
import { StrictMode } from "react"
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
import { DICTIONARIES } from "@/presentation/redactor/i18n"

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

export { HTML_LANG, localeModule, OG_LOCALE }

export async function render(url: string) {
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

  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <App locale={locale}>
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

const REDACTOR_PATH = "/limpa-log"

/** The log scrubber in every language: documents apart from the app. */
export const redactorRoutes = LANGUAGES.map((language) => ({
  language,
  url: localizedPath(language, REDACTOR_PATH),
}))

export async function renderRedactor(url: string) {
  const language = languageFromPath(url)
  const { t } = await loadLocale(language)
  const { seoTitle, lead } = DICTIONARIES[language]
  const seo = resolveSeo(
    {
      title: seoTitle,
      description: lead,
      path: REDACTOR_PATH,
      image: "limpa-log",
    },
    language,
    t
  )
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <RedactorApp initialLanguage={language} />
    </StrictMode>,
    { progressiveChunkSize: Number.POSITIVE_INFINITY }
  )
  const chunks: Buffer[] = []
  for await (const chunk of prelude) chunks.push(Buffer.from(chunk))
  return { html: Buffer.concat(chunks).toString("utf-8"), seo }
}
