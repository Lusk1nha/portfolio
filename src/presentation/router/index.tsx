import { createBrowserRouter, matchRoutes } from "react-router-dom"
import { type Language, languageBase } from "@/domain/value-objects/Language"
import { routes } from "@/presentation/router/routes"

/**
 * Resolves the lazy route for the current URL before the router exists, so the
 * first client render matches the prerendered HTML and hydration can reuse it.
 */
export async function createRouter(language: Language) {
  const basename = languageBase(language)
  const matches = matchRoutes(routes, window.location, basename) ?? []

  await Promise.all(
    matches.map(async ({ route }) => {
      if (typeof route.lazy !== "function") return
      Object.assign(route, await route.lazy(), { lazy: undefined })
    })
  )

  return createBrowserRouter(routes, { basename })
}
