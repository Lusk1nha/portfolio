import watchlist640 from "@/assets/projects/baixou-watchlist-640.avif"
import watchlist800 from "@/assets/projects/baixou-watchlist-800.avif"
import watchlistWebp from "@/assets/projects/baixou-watchlist.webp"
import alerts640 from "@/assets/projects/baixou-alerts-640.avif"
import alerts800 from "@/assets/projects/baixou-alerts-800.avif"
import alertsWebp from "@/assets/projects/baixou-alerts.webp"

export interface Shot {
  readonly avif: string
  readonly fallback: string
  readonly width: number
  readonly height: number
  readonly alt: { readonly pt: string; readonly en: string }
}

/** Public screenshots by project slug; the first one is the cover. */
export const PROJECT_SHOTS: Record<string, readonly Shot[]> = {
  baixou: [
    {
      avif: `${watchlist640} 640w, ${watchlist800} 800w`,
      fallback: watchlistWebp,
      width: 800,
      height: 749,
      alt: {
        pt: "Lista do Baixou com oito produtos de demonstração, preço atual, variação em 7 dias e situação da meta",
        en: "Baixou's watchlist with eight demo products, their current price, 7-day change and goal status (interface in Portuguese)",
      },
    },
    {
      avif: `${alerts640} 640w, ${alerts800} 800w`,
      fallback: alertsWebp,
      width: 800,
      height: 575,
      alt: {
        pt: "Tela de alertas do Baixou com dados de demonstração",
        en: "Baixou's alerts screen with demo data (interface in Portuguese)",
      },
    },
  ],
}
