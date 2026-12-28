import type { Part, Point } from "./diorama"

/** The stops of the immersive mode: the sections of the page, in its words. */
export type StationId = "boot" | "projects" | "stack" | "experience" | "contact"

export interface Station {
  readonly id: StationId
  /** What this stop is about; the rest steps back. */
  readonly parts: readonly Part[]
  /** The point in the middle of the picture. */
  readonly look: Point
  /** How much of the world fits in the shorter side of the picture. */
  readonly span: number
}

export const STATIONS: readonly Station[] = [
  { id: "boot", parts: ["terminal"], look: [0, 1.2, 0.6], span: 9.5 },
  { id: "projects", parts: ["projects"], look: [5.6, 0.9, 5.6], span: 13 },
  {
    id: "stack",
    parts: ["workers", "database", "cache"],
    look: [4.9, 0.8, -0.8],
    span: 13.2,
  },
  { id: "experience", parts: ["logs"], look: [-3.4, 1.8, -5.2], span: 11 },
  {
    id: "contact",
    parts: ["gateway", "queue"],
    look: [-2.8, 0.9, 3.6],
    span: 11.5,
  },
]

/** The station `by` stops away; the ends hold. */
export function step(from: StationId, by: number): StationId {
  const index = STATIONS.findIndex(({ id }) => id === from) + by
  return STATIONS[Math.min(Math.max(index, 0), STATIONS.length - 1)].id
}
