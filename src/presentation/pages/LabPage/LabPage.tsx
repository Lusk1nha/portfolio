import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useSeo } from "@/presentation/hooks/useSeo"
import { LabDeck } from "@/presentation/lab/LabDeck"

export function LabPage() {
  const { t } = useLanguage()

  useSeo({
    ...t.seo.lab,
    path: "/lab",
    image: "lab",
  })

  return (
    <div className="overflow-x-clip px-4 pb-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* One line, so that the whole stage is in sight from the start. */}
        <div className="flex h-12 items-center gap-3">
          <h1 className="text-lg font-extrabold text-(--fg)">{t.lab.title}</h1>
          <p className="text-[13px] text-(--muted)">{t.lab.subtitle}</p>
        </div>
        <LabDeck />
        <p className="mt-2 max-w-2xl text-[13px] text-(--muted)">
          {t.lab.intro}
        </p>
      </div>
    </div>
  )
}
