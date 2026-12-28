import type { Station } from "@/domain/immersive/stations"

/** The theme's colours a scene paints with, as `#rrggbb`. */
export type ScenePalette = Readonly<Record<"bg" | "surface" | "fg", string>>

/** What the last second was like, for the line of readings. */
export interface SceneStats {
  /** Zero until a first second has gone by. */
  readonly fps: number
  readonly drawCalls: number
  readonly triangles: number
}

/** The diorama in three dimensions, whatever draws it. */
export interface ImmersiveScene {
  goTo(station: Station): void
  setPalette(palette: ScenePalette): void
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
  /** The device took the graphics away. The scene is over: dispose of it. */
  readonly onLost: () => void
}
