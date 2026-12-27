import type { ProjectSlug } from "@/domain/content/slugs"
import watchlist640 from "@/assets/projects/baixou-watchlist-640.avif"
import watchlist800 from "@/assets/projects/baixou-watchlist-800.avif"
import watchlistWebp from "@/assets/projects/baixou-watchlist.webp"
import alerts640 from "@/assets/projects/baixou-alerts-640.avif"
import alerts800 from "@/assets/projects/baixou-alerts-800.avif"
import alertsWebp from "@/assets/projects/baixou-alerts.webp"

/** A public screenshot; its alt text lives in the content of each language. */
export interface Shot {
  readonly avif: string
  readonly fallback: string
  readonly width: number
  readonly height: number
}

/** Public screenshots by project slug; the first one is the cover. */
export const PROJECT_SHOTS: Partial<Record<ProjectSlug, readonly Shot[]>> = {
  baixou: [
    {
      avif: `${watchlist640} 640w, ${watchlist800} 800w`,
      fallback: watchlistWebp,
      width: 800,
      height: 749,
    },
    {
      avif: `${alerts640} 640w, ${alerts800} 800w`,
      fallback: alertsWebp,
      width: 800,
      height: 575,
    },
  ],
}
