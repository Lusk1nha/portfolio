import type { ProjectStatus } from "@/domain/entities/Project"
import type { ThemeName } from "@/domain/value-objects/ThemeName"

/**
 * The colour a project's state has in the immersive mode, out of each signature
 * theme's syntax: string, type, constant and regular expression. None of them
 * comes near the accent, which means something else.
 */
export const SYNTAX: Readonly<
  Record<ThemeName, Readonly<Record<ProjectStatus, string>>>
> = {
  "ayu-dark": {
    active: "#aad94c",
    released: "#59c2ff",
    delivered: "#d2a6ff",
    wip: "#95e6cb",
  },
  gruvbox: {
    active: "#c5c84a",
    released: "#9dbfb0",
    delivered: "#e0a3b5",
    wip: "#9ccb8d",
  },
  cs16: {
    active: "#a9dc86",
    released: "#9fd3e6",
    delivered: "#dcbfe8",
    wip: "#9fe6cc",
  },
  terminal: {
    active: "#d7ff5f",
    released: "#5fd7ff",
    delivered: "#d7a6ff",
    wip: "#5fffd7",
  },
  dune: {
    active: "#3f5a14",
    released: "#1c4f74",
    delivered: "#6a2c6e",
    wip: "#0d5549",
  },
}
