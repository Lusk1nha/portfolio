import type { NavPageId } from "@/presentation/router/pages"

type Page = Exclude<NavPageId, "home">
export type JourneyPage = "experience" | "stack" | "clients" | "cv"

/**
 * The header shows five places instead of every page: the ones about the
 * career share one card, and the tools open straight from theirs.
 */
export const MENU: readonly {
  readonly id: Page
  readonly group?: "journey" | "tools"
}[] = [
  { id: "projects" },
  { id: "experience", group: "journey" },
  { id: "lab" },
  { id: "tools", group: "tools" },
  { id: "contact" },
]

export const JOURNEY: readonly JourneyPage[] = [
  "experience",
  "stack",
  "clients",
  "cv",
]

/** Each tool is a document of its own, outside the app's routes. */
export const TOOLS = [
  {
    id: "limpaLog",
    name: "limpa-log",
    path: "/limpa-log",
    field: "password=",
    value: "S3nh4!",
  },
  {
    id: "rastro",
    name: "rastro",
    path: "/rastro",
    field: "em=",
    value: "3Vd7CybZ",
  },
] as const

export const pathOf = (page: Page) => `/${page}`
