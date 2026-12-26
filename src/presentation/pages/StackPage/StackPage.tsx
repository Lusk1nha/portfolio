import { StackGrid } from "@/presentation/sections/StackGrid/StackGrid"
import { useSeo } from "@/presentation/hooks/useSeo"

export function StackPage() {
  useSeo({
    title: "Stack",
    description:
      "The stack Lucas Pedro da Hora works with: React, Next.js, TypeScript, Node.js, NestJS, PostgreSQL, FastAPI, Rust, Docker, GCP, RabbitMQ and AI integrations.",
    path: "/stack",
    image: "stack",
  })

  return <StackGrid />
}
