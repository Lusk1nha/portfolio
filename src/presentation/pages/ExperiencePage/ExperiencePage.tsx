import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { ExperienceTimeline } from "@/presentation/sections/ExperienceTimeline/ExperienceTimeline"
import { useSeo } from "@/presentation/hooks/useSeo"

export function ExperiencePage() {
  const { t } = useLanguage()

  useSeo({
    ...t.seo.experience,
    path: "/experience",
    image: "experience",
  })

  return <ExperienceTimeline />
}
