import { Color } from "three"
import type { ScenePalette } from "@/domain/ports/ImmersiveScene"
import type { Paint } from "./surface"

const mix = (from: string, to: string, amount: number) =>
  new Color(from).lerp(new Color(to), amount)

/**
 * The colour of every tone in a theme: the mixes of the drawing, in light. What
 * is `lit` starts out lighter, for light to have something to work with.
 */
export function tonesOf(
  palette: ScenePalette,
  lit: boolean
): (paint: Paint) => Color {
  const { bg, surface, surface2, surfaceHover, muted, accent } = palette
  const tones = {
    floor: mix(surface, surfaceHover, 0.55),
    body: mix(surfaceHover, muted, 0.16),
    panel: lit ? mix(surface2, muted, 0.05) : mix(bg, surface2, 0.45),
    line: mix(muted, surface2, 0.62),
    text: new Color(muted),
    accent: new Color(accent),
    // Light mixes towards white faster than towards black.
    trail: mix(accent, bg, palette.mode === "dark" ? 0.55 : 0.2),
  }
  const projects = palette.projects.map((color) => new Color(color))
  return ({ tone, project }) =>
    tone === "project" ? projects[project!] : tones[tone]
}
