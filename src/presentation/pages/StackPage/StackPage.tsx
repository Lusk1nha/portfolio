import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { StackGrid } from "@/presentation/sections/StackGrid/StackGrid"
import { useSeo } from "@/presentation/hooks/useSeo"

export function StackPage() {
  const { t } = useLanguage()

  useSeo({
    ...t.seo.stack,
    path: "/stack",
    image: "stack",
  })

  return <StackGrid />
}
