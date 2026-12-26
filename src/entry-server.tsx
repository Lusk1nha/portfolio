import { StrictMode } from "react"
import { prerenderToNodeStream } from "react-dom/static"
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from "react-router-dom"
import App from "@/App"
import { routes as appRoutes } from "@/presentation/router/routes"
import { lastRenderedSeo } from "@/presentation/hooks/useSeo"

export { resolveSeo } from "@/presentation/hooks/useSeo"

/** Every indexable URL. Drives both prerendering and the sitemap. */
export const routes = [
  "/",
  "/projects",
  "/experience",
  "/stack",
  "/clients",
  "/contact",
  "/cv",
]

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
