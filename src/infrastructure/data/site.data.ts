import { getYearsLabel } from "@/domain/value-objects/YearsOfExperience"

/** Single source of truth for the facts repeated across pages and metadata. */
export const SITE = {
  url: "https://lucaspedro.dev",
  name: "Lucas Pedro da Hora",
  role: "Senior Full Stack Developer",
  stack: [
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "NestJS",
    "PostgreSQL",
  ],
  email: "lucaspedro517@gmail.com",
  github: "https://github.com/Lusk1nha",
  linkedin: "https://www.linkedin.com/in/olucaspedro/",
} as const

export const SITE_TITLE = `${SITE.name} — ${SITE.role}`

export const SITE_DESCRIPTION = `${SITE.role} in São Paulo with ${getYearsLabel("en")} of experience in React, Next.js, TypeScript, Node.js, NestJS and PostgreSQL. Clean Architecture, DDD and AI automation.`
