import type { LocalText } from "@/domain/value-objects/LocalText"

export type SystemKind =
  | "learning"
  | "tickets"
  | "checklist"
  | "requests"
  | "crm"
  | "landing"

export interface Client {
  readonly id: string
  readonly name: string
  readonly kind: SystemKind
  readonly project: LocalText
}
