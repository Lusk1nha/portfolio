import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { ExperienceTimeline } from "@/presentation/sections/ExperienceTimeline/ExperienceTimeline"
import { useSeo } from "@/presentation/hooks/useSeo"

export function ExperiencePage() {
  const { t } = useLanguage()

  useSeo({
    title: "Experience",
    localTitle: t.experience.title,
    description:
      "Career path of Lucas Pedro da Hora, Senior Full Stack Developer: from intern to senior at Class Solutions and HUB Brasil, with React, NestJS, PostgreSQL and DDD.",
    path: "/experience",
    image: "experience",
  })

  return <ExperienceTimeline />
}
