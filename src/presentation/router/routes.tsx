import type { RouteObject } from "react-router-dom"
import { AppLayout } from "@/presentation/components/layout/AppLayout/AppLayout"
import { ErrorPage } from "@/presentation/pages/ErrorPage/ErrorPage"
import { PAGES } from "./pages"

const errorElement = <ErrorPage />

/**
 * Pages are split with route-level `lazy` instead of React.lazy + Suspense, so
 * the prerendered HTML holds the real page and never a loading fallback.
 */
export const routes: RouteObject[] = [
  {
    path: "/",
    element: <AppLayout />,
    errorElement,
    children: [
      ...PAGES.map(({ path, load }) => ({
        ...(path === "/" ? { index: true as const } : { path: path.slice(1) }),
        errorElement,
        lazy: async () => ({ Component: await load() }),
      })),
      {
        path: "*",
        lazy: async () => ({
          Component: (
            await import("@/presentation/pages/NotFoundPage/NotFoundPage")
          ).NotFoundPage,
        }),
      },
    ],
  },
]
