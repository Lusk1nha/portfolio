import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/react"
import "@/styles/site.css"
import App from "./App"
import { HTML_LANG, languageFromPath } from "@/domain/value-objects/Language"
import { createRouter } from "@/presentation/router"
import { loadLocale } from "@/infrastructure/content/loadLocale"
import { allowSkippedTransitions } from "@/infrastructure/browser/skippedTransitions"
import { rootErrorOptions } from "@/infrastructure/browser/rootErrorOptions"

// Dev console easter egg — visible to anyone who opens DevTools
console.log(
  "%c lucas / portfolio ",
  "background:#3b82f6;color:#fff;font-weight:bold;padding:4px 10px;border-radius:2px;font-family:monospace"
)
console.log(
  "%c Built with React · TypeScript\n Source: github.com/Lusk1nha/portfolio",
  "color:#64748b;font-size:12px;font-family:monospace"
)
console.log(
  "%c type 'secret' in the terminal to find easter eggs",
  "color:#3b82f6;font-size:11px;font-family:monospace"
)

allowSkippedTransitions()

const language = languageFromPath(window.location.pathname)
const container = document.getElementById("root")!

Promise.all([createRouter(language), loadLocale(language)]).then(
  ([router, locale]) => {
    const app = (
      <StrictMode>
        <App locale={locale} buildDay={container.dataset.built}>
          <RouterProvider router={router} />
        </App>
      </StrictMode>
    )

    // Production pages are prerendered; the dev server ships an empty root. The
    // single 404 page is in English, so other languages render it from scratch.
    const prerendered =
      container.hasChildNodes() &&
      document.documentElement.lang === HTML_LANG[language]

    if (prerendered) hydrateRoot(container, app, rootErrorOptions)
    else createRoot(container, rootErrorOptions).render(app)
  }
)

// Kept out of the hydrated tree: the prerenderer does not output these.
const insights = document.body.appendChild(document.createElement("div"))
createRoot(insights).render(
  <>
    <Analytics />
    <SpeedInsights />
  </>
)
