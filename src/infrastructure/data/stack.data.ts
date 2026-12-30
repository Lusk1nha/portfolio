import type { StackItem } from "@/domain/entities/StackItem"

export const STACK_ITEMS: StackItem[] = [
  // Frontend
  { id: "react", name: "React", group: "frontend", featured: true },
  {
    id: "typescript",
    name: "TypeScript",
    group: "frontend",
    featured: true,
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    group: "frontend",
    featured: true,
  },
  { id: "vite", name: "Vite", group: "frontend", featured: false },

  // Backend
  { id: "nestjs", name: "NestJS", group: "backend", featured: true },
  {
    id: "nodejs",
    name: "Node.js",
    group: "backend",
    featured: true,
  },
  { id: "rust", name: "Rust", group: "backend", featured: true },
  { id: "axum", name: "Axum", group: "backend", featured: false },
  { id: "python", name: "Python", group: "backend", featured: true },
  {
    id: "fastapi",
    name: "FastAPI",
    group: "backend",
    featured: true,
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    group: "backend",
    featured: true,
  },
  { id: "mongodb", name: "MongoDB", group: "backend", featured: false },

  // Messaging
  {
    id: "pubsub",
    name: "Google Pub/Sub",
    group: "backend",
    featured: true,
  },

  // AI
  { id: "atlas-search", name: "Atlas Search", group: "ai", featured: false },
  {
    id: "azure-openai",
    name: "Azure OpenAI",
    group: "ai",
    featured: true,
  },
  {
    id: "cognitive-search",
    name: "Azure Cognitive Search",
    group: "ai",
    featured: false,
  },

  // Architecture
  { id: "ddd", name: "DDD", group: "architecture", featured: true },
  {
    id: "microservices",
    name: "Microservices",
    group: "architecture",
    featured: true,
  },
  {
    id: "clean-arch",
    name: "Clean Architecture",
    group: "architecture",
    featured: true,
  },
  { id: "solid", name: "SOLID", group: "architecture", featured: true },

  // Tools
  { id: "tauri", name: "Tauri", group: "tools", featured: true },
  { id: "spfx", name: "SharePoint (SPFx)", group: "tools", featured: false },
  {
    id: "power-platform",
    name: "Power Platform",
    group: "tools",
    featured: false,
  },
  { id: "turborepo", name: "Turborepo", group: "tools", featured: false },
  { id: "pnpm", name: "pnpm", group: "tools", featured: false },
]
