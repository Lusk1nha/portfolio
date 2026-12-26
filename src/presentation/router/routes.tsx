import type { RouteObject } from "react-router-dom"
import { AppLayout } from "@/presentation/components/layout/AppLayout/AppLayout"
import { ErrorPage } from "@/presentation/pages/ErrorPage/ErrorPage"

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
      {
        index: true,
        errorElement,
        lazy: async () => ({
          Component: (await import("@/presentation/pages/HomePage/HomePage"))
            .HomePage,
        }),
      },
      {
        path: "projects",
        errorElement,
        lazy: async () => ({
          Component: (
            await import("@/presentation/pages/ProjectsPage/ProjectsPage")
          ).ProjectsPage,
        }),
      },
      {
        path: "projects/:slug",
        errorElement,
        lazy: async () => ({
          Component: (
            await import("@/presentation/pages/ProjectPage/ProjectPage")
          ).ProjectPage,
        }),
      },
      {
        path: "experience",
        errorElement,
        lazy: async () => ({
          Component: (
            await import("@/presentation/pages/ExperiencePage/ExperiencePage")
          ).ExperiencePage,
        }),
      },
      {
        path: "stack",
        errorElement,
        lazy: async () => ({
          Component: (await import("@/presentation/pages/StackPage/StackPage"))
            .StackPage,
        }),
      },
      {
        path: "clients",
        errorElement,
        lazy: async () => ({
          Component: (
            await import("@/presentation/pages/ClientsPage/ClientsPage")
          ).ClientsPage,
        }),
      },
      {
        path: "contact",
        errorElement,
        lazy: async () => ({
          Component: (
            await import("@/presentation/pages/ContactPage/ContactPage")
          ).ContactPage,
        }),
      },
      {
        path: "cv",
        errorElement,
        lazy: async () => ({
          Component: (await import("@/presentation/pages/CvPage/CvPage"))
            .CvPage,
        }),
      },
      {
        path: "privacy",
        errorElement,
        lazy: async () => ({
          Component: (
            await import("@/presentation/pages/PrivacyPage/PrivacyPage")
          ).PrivacyPage,
        }),
      },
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
