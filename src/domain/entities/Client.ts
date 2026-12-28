export type SystemKind =
  | "learning"
  | "tickets"
  | "checklist"
  | "requests"
  | "crm"
  | "landing"

export type ClientId =
  | "siemens-healthineers"
  | "nubank-ironman"
  | "c6-bank"
  | "ajinomoto"
  | "nsk"
  | "maxion-wheels"
  | "vedacit"

export interface ClientFacts {
  readonly id: ClientId
  readonly name: string
  readonly kind: SystemKind
}

export interface Client extends ClientFacts {
  /** What was built, in the reader's language. */
  readonly project: string
}
