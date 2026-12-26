import type { LocalText } from "@/domain/value-objects/LocalText"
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
  readonly alt: LocalText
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
        es: "Lista de Baixou con ocho productos de demostración, precio actual, variación en 7 días y estado de la meta (interfaz en portugués)",
        fr: "Liste de Baixou avec huit produits de démonstration, prix actuel, variation sur 7 jours et état de l'objectif (interface en portugais)",
        zh: "Baixou 的监控列表，包含八个演示商品及其当前价格、7 天变化和目标状态（界面为葡萄牙语）",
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
        es: "Pantalla de alertas de Baixou con datos de demostración (interfaz en portugués)",
        fr: "Écran d'alertes de Baixou avec des données de démonstration (interface en portugais)",
        zh: "Baixou 的提醒页面，使用演示数据（界面为葡萄牙语）",
      },
    },
  ],
}
