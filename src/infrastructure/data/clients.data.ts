import type { ClientFacts } from "@/domain/entities/Client"

/** Strongest names first. The current employer is not listed as a client. */
export const CLIENTS: readonly ClientFacts[] = [
  {
    id: "siemens-healthineers",
    name: "Siemens Healthineers",
    kind: "requests",
  },
  {
    id: "nubank-ironman",
    name: "Nubank — IronMan",
    kind: "tickets",
  },
  {
    id: "c6-bank",
    name: "C6 Bank",
    kind: "landing",
  },
  {
    id: "ajinomoto",
    name: "Ajinomoto",
    kind: "checklist",
  },
  {
    id: "nsk",
    name: "NSK",
    kind: "tickets",
  },
  {
    id: "maxion-wheels",
    name: "Maxion Wheels",
    kind: "tickets",
  },
  {
    id: "vedacit",
    name: "Vedacit",
    kind: "learning",
  },
]
