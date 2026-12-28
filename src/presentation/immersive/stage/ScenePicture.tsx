import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { Quality } from "@/domain/immersive/quality"
import type { Station } from "@/domain/immersive/stations"
import type { ImmersiveScene, SceneStats } from "@/domain/ports/ImmersiveScene"
import { useTheme } from "@/presentation/contexts/useTheme"
import { readPalette } from "./readPalette"

interface Props {
  station: Station
  /** One colour per project, in the order of the shelf. */
  colors: readonly string[]
  /** What the scene may spend. */
  quality: Quality
  pointed: number | null
  chosen: number | null
  onPoint: (project: number | null) => void
  onChoose: (project: number) => void
  onDrawn: () => void
  /** A second has gone by. */
  onStats: (stats: SceneStats) => void
  /** It could not be downloaded or started, or the device took it away. */
  onFailed: () => void
}

/** The letters on the floor are painted once: their font has to be there. */
const LETTERS = '700 74px "JetBrains Mono Variable"'

/**
 * The diorama in three dimensions, downloaded when this is first shown. It says
 * nothing the panels do not say.
 */
export function ScenePicture(props: Props) {
  const { station, colors, pointed, chosen } = props
  const canvas = useRef<HTMLCanvasElement>(null)
  const { theme, themeData } = useTheme()
  const { mode } = themeData
  const [scene, setScene] = useState<ImmersiveScene | null>(null)

  // The scene outlives many renders and always talks to the last one.
  const latest = useRef({ ...props, mode })
  useLayoutEffect(() => {
    latest.current = { ...props, mode }
  })

  useEffect(() => {
    let gone = false
    let made: ImmersiveScene | null = null
    const fail = () => {
      if (!gone) latest.current.onFailed()
    }

    async function start() {
      const [{ createScene }] = await Promise.all([
        import("../scene/createScene"),
        document.fonts.load(LETTERS),
      ])
      if (gone) return
      const { station, mode, colors, quality } = latest.current
      made = createScene(canvas.current!, {
        station,
        palette: readPalette(mode, colors),
        dpr: quality.dpr,
        particles: quality.particles,
        onDrawn: () => latest.current.onDrawn(),
        onPoint: (project) => latest.current.onPoint(project),
        onChoose: (project) => latest.current.onChoose(project),
        onLost: fail,
      })
      setScene(made)
    }
    start().catch(fail)
    const readings = window.setInterval(
      () => made && latest.current.onStats(made.stats()),
      1000
    )

    return () => {
      gone = true
      window.clearInterval(readings)
      made?.dispose()
    }
  }, [])

  useEffect(() => scene?.goTo(station), [scene, station])
  useEffect(() => scene?.light(pointed, chosen), [scene, pointed, chosen])
  useEffect(
    () => scene?.setPalette(readPalette(mode, colors)),
    [scene, theme, mode, colors]
  )

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="im-canvas"
      data-pointing={pointed !== null}
    />
  )
}
