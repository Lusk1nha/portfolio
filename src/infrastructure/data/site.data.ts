/** Single source of truth for the facts repeated across pages and metadata. */
export const SITE = {
  url: "https://lucaspedro.dev",
  name: "Lucas Pedro da Hora",
  role: "Senior Full Stack Developer",
  stack: ["React", "TypeScript", "Node.js", "NestJS", "PostgreSQL"],
  email: "lucaspedro517@gmail.com",
  github: "https://github.com/Lusk1nha",
  linkedin: "https://www.linkedin.com/in/olucaspedro/",
} as const

export const SITE_TITLE = `${SITE.name} — ${SITE.role}`
