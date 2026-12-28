import type { ScenePalette } from "@/domain/ports/ImmersiveScene"
import type { ThemeMode } from "@/domain/value-objects/ThemeName"

/**
 * The theme as the page has it right now. Whatever a colour is written as, a
 * variable or a mix, the browser turns it into the plain one a scene can use.
 */
export function readPalette(
  mode: ThemeMode,
  projects: readonly string[]
): ScenePalette {
  const probe = document.createElement("span")
  document.documentElement.append(probe)
  const pen = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!

  const read = (color: string) => {
    probe.style.color = color
    pen.fillStyle = getComputedStyle(probe).color
    pen.fillRect(0, 0, 1, 1)
    const [r, g, b] = pen.getImageData(0, 0, 1, 1).data
    return `#${[r, g, b].map((part) => part.toString(16).padStart(2, "0")).join("")}`
  }
  const palette = {
    mode,
    bg: read("var(--bg)"),
    surface: read("var(--surface)"),
    surface2: read("var(--surface-2)"),
    surfaceHover: read("var(--surface-hover)"),
    muted: read("var(--muted)"),
    fg: read("var(--fg)"),
    accent: read("var(--accent)"),
    projects: projects.map(read),
  }
  probe.remove()
  return palette
}
