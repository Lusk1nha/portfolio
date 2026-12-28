import { useState } from "react"
import { QUALITY } from "@/domain/immersive/quality"
import type { Station } from "@/domain/immersive/stations"
import type { Tier } from "@/domain/immersive/tiers"
import type { SceneStats } from "@/domain/ports/ImmersiveScene"
import { DioramaPoster } from "../poster/DioramaPoster"
import { ScenePicture } from "./ScenePicture"

interface Props {
  /** "0" is the drawing alone. */
  tier: Tier
  station: Station
  colors: readonly string[]
  pointed: number | null
  chosen: number | null
  onPoint: (project: number | null) => void
  onChoose: (project: number) => void
  onStats: (stats: SceneStats) => void
  onFailed: () => void
}

/**
 * The picture of the mode: the drawing at once, and the scene over it when
 * there is one to show. If the scene goes, the drawing is there again, at the
 * same stop.
 */
export function Stage({ tier, onStats, onFailed, ...picture }: Props) {
  const [scene, setScene] = useState<"coming" | "drawn" | "settled">("coming")
  const { station, colors, chosen, onChoose, pointed, onPoint } = picture

  return (
    <>
      {(tier === "0" || scene !== "settled") && (
        <DioramaPoster
          station={station}
          colors={colors}
          chosen={chosen}
          onChoose={onChoose}
        />
      )}
      {tier !== "0" && (
        <div
          className="im-scene"
          data-drawn={scene !== "coming"}
          onTransitionEnd={() => setScene("settled")}
        >
          <ScenePicture
            station={station}
            colors={colors}
            dpr={QUALITY[tier].dpr}
            pointed={pointed}
            chosen={chosen}
            onPoint={onPoint}
            onChoose={onChoose}
            onDrawn={() => setScene("drawn")}
            onStats={onStats}
            onFailed={onFailed}
          />
        </div>
      )}
    </>
  )
}
