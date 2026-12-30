import type {
  ExperienceFacts,
  InterludeFacts,
} from "@/domain/entities/Experience"

export const EXPERIENCES: readonly ExperienceFacts[] = [
  {
    id: "hub-brasil-senior",
    company: "HUB Brasil",
    companyUrl: "https://www.hubbrasil.com.br",
    level: "senior",
    startDate: "2026-08",
    endDate: null,
    outcome: "~5x",
    stack: [
      "NestJS",
      "React",
      "TypeScript",
      "PostgreSQL",
      "Google Pub/Sub",
      "FastAPI",
      "DDD",
      "Microservices",
    ],
  },
  {
    id: "hub-brasil-mid",
    company: "HUB Brasil",
    companyUrl: "https://www.hubbrasil.com.br",
    level: "mid",
    startDate: "2025-08",
    endDate: "2026-08",
    stack: [
      "NestJS",
      "FastAPI",
      "React",
      "TypeScript",
      "PostgreSQL",
      "Google Pub/Sub",
      "DDD",
      "Microservices",
    ],
  },
  {
    id: "class-solutions-mid",
    company: "Class Solutions",
    level: "mid",
    startDate: "2024-06",
    endDate: "2025-01",
    stack: [
      "React.js",
      "Node.js",
      "Python",
      "Azure OpenAI",
      "SPFx",
      "Power Platform",
      "Azure DevOps",
    ],
  },
  {
    id: "class-solutions-junior",
    company: "Class Solutions",
    level: "junior",
    startDate: "2023-01",
    endDate: "2024-06",
    outcome: "~70%",
    stack: [
      "React.js",
      "SPFx",
      "TypeScript",
      "Azure OpenAI",
      "Azure Cognitive Search",
    ],
  },
  {
    id: "class-solutions-intern",
    company: "Class Solutions",
    level: "intern",
    startDate: "2021-09",
    endDate: "2023-01",
    stack: [
      "React.js",
      "SPFx",
      "Microsoft Graph API",
      "JavaScript",
      "RESTful Services",
    ],
  },
]

export const CAREER_INTERLUDES: readonly InterludeFacts[] = [
  {
    id: "study-2025",
    startDate: "2025-02",
    endDate: "2025-07",
  },
]
