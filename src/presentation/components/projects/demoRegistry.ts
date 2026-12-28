import type { ComponentType } from "react"
import type { ProjectSlug } from "@/domain/content/slugs"
import { PriceDrop, Ticket } from "./demos"

/** Projects with something of their own to show; the rest show their layers. */
export const DEMOS: Partial<Record<ProjectSlug, ComponentType>> = {
  baixou: PriceDrop,
  "nexus-helpdesk": Ticket,
}
