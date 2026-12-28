import type { ExperimentId } from "@/domain/lab/experiments"
import type { WorldModule } from "./world"

/** Each experiment is its own download, made when it is first run. */
export const WORLDS: Record<ExperimentId, () => Promise<WorldModule>> = {
  galaxies: () => import("./galaxies/world"),
  planet: () => import("./planet/world"),
  "black-hole": () => import("./blackHole/world"),
}
