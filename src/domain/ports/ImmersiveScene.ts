import type { Station } from "@/domain/immersive/stations"
import type { ThemeMode } from "@/domain/value-objects/ThemeName"

/** The theme's colours a scene paints with, all as `#rrggbb`. */
export interface ScenePalette {
  readonly mode: ThemeMode
  readonly bg: string
  readonly surface: string
  readonly surface2: string
  readonly surfaceHover: string
  readonly muted: string
  readonly fg: string
  readonly accent: string
  /** One per project, in the order of the shelf. */
  readonly projects: readonly string[]
}

/** What the last second was like, for the line of readings. */
export interface SceneStats {
  /** Zero until a first second has gone by. */
  readonly fps: number
  readonly drawCalls: number
  readonly triangles: number
}

/** The diorama in three dimensions, whatever draws it. */
export interface ImmersiveScene {
  /** Sets out for a stop, from wherever it is; the last one asked for wins. */
  goTo(station: Station): void
  setPalette(palette: ScenePalette): void
  /** Which project is looked at and which one is open, by their places. */
  light(pointed: number | null, chosen: number | null): void
  stats(): SceneStats
  /**
   * Gives everything back, the graphics context included, so its canvas cannot
   * be drawn on again. Nothing is called back afterwards.
   */
  dispose(): void
}

export interface SceneOptions {
  readonly station: Station
  readonly palette: ScenePalette
  /** Pixels drawn per CSS pixel, at most. */
  readonly dpr: number
  /** Letters in the rain of code, seen or not. */
  readonly particles: number
  /** The first picture is on the canvas. */
  readonly onDrawn: () => void
  /** The mouse came to rest on another project, or on none. */
  readonly onPoint: (project: number | null) => void
  /** A project was pressed. */
  readonly onChoose: (project: number) => void
  /** The device took the graphics away. The scene is over: dispose of it. */
  readonly onLost: () => void
}
