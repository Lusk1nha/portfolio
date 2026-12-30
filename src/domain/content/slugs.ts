/** Identifiers of the portfolio's projects, in display order. */
export const PROJECT_SLUGS = [
  "workflow-platform",
  "hub-crm",
  "baixou",
  "nexus-helpdesk",
  "conduit",
  "component-libraries",
  "ai-chatbot-platform",
  "power-platform-monitor",
] as const

export type ProjectSlug = (typeof PROJECT_SLUGS)[number]
