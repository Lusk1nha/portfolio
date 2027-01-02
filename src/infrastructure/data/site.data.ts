/** Single source of truth for the facts repeated across pages and metadata. */
export const SITE = {
  url: "https://lucaspedro.dev",
  name: "Lucas Pedro da Hora",
  role: "Senior Full Stack Developer",
  stack: ["React", "TypeScript", "Node.js", "NestJS", "PostgreSQL"],
  email: "lucaspedro517@gmail.com",
  github: "https://github.com/Lusk1nha",
  linkedin: "https://www.linkedin.com/in/olucaspedro/",
  /** The business line. */
  whatsapp: { href: "https://wa.me/5511947632796", label: "+55 11 94763-2796" },
} as const

export const SITE_TITLE = `${SITE.name} — ${SITE.role}`

/** What this site is built with: evidence a reader can open and check. */
export const THIS_SITE = {
  name: "lucaspedro.dev",
  stack: [
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Vite",
    "pnpm",
    "DDD",
    "Clean Architecture",
    "SOLID",
  ],
}
