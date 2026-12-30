import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useSeo } from "@/presentation/hooks/useSeo"
import { ToolSpotlight } from "@/presentation/sections/ToolSpotlight/ToolSpotlight"

export function ToolsPage() {
  const { t } = useLanguage()

  useSeo({
    ...t.seo.tools,
    path: "/tools",
    image: "tools",
  })

  return (
    <div className="pb-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline gap-3 px-4 pt-8 sm:px-6 xl:px-0">
        <h1 className="text-lg font-extrabold text-(--fg)">{t.tools.title}</h1>
        <p className="text-[13px] text-(--muted)">{t.tools.subtitle}</p>
      </div>
      <ToolSpotlight tool="limpaLog" />
      <ToolSpotlight tool="rastro" />
    </div>
  )
}
