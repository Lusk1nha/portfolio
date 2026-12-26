import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { StackGrid } from "@/presentation/sections/StackGrid/StackGrid"
import { useSeo } from "@/presentation/hooks/useSeo"

export function StackPage() {
  const { t } = useLanguage()

  useSeo({
    title: "Stack",
    localTitle: t.stack.title,
    description:
      "The stack Lucas Pedro da Hora works with: React, Next.js, TypeScript, Node.js, NestJS, PostgreSQL, FastAPI, Rust, Docker, GCP, RabbitMQ and AI integrations.",
    path: "/stack",
    image: "stack",
  })

  return <StackGrid />
}
