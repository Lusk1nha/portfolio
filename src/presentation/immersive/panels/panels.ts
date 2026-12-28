import type { ReactNode } from "react"
import type { StationId } from "@/domain/immersive/stations"
import { BootPanel } from "./BootPanel"
import { ContactPanel } from "./ContactPanel"
import { ExperiencePanel } from "./ExperiencePanel"
import { ProjectsPanel } from "./ProjectsPanel"
import { StackPanel } from "./StackPanel"

export interface PanelProps {
  readonly colors: readonly string[]
  readonly chosen: number | null
  readonly onChoose: (project: number | null) => void
}

/** What each stop says. A new stop is an entry here and one in `STATIONS`. */
export const PANELS: Readonly<
  Record<StationId, (props: PanelProps) => ReactNode>
> = {
  boot: BootPanel,
  projects: ProjectsPanel,
  stack: StackPanel,
  experience: ExperiencePanel,
  contact: ContactPanel,
}
