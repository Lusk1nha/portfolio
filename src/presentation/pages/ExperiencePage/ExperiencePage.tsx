import { ExperienceTimeline } from "@/presentation/sections/ExperienceTimeline/ExperienceTimeline"
import { useSeo } from "@/presentation/hooks/useSeo"

export function ExperiencePage() {
  useSeo({
    title: "Experience",
    description:
      "Career path of Lucas Pedro da Hora, Senior Full Stack Developer: from intern to senior at Class Solutions and HUB Brasil, with React, NestJS, PostgreSQL and DDD.",
    path: "/experience",
    image: "experience",
  })

  return <ExperienceTimeline />
}
