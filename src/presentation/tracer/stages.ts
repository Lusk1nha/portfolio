import type { Way } from "@/domain/trace/report"
import type { Step } from "@/domain/trace/trail"
import { fill, type Dictionary } from "./i18n"

/** The names by which each layer is known; the forms have none to show. */
const LAYER_NAMES: Partial<Record<Step, string>> = {
  url: "URL",
  escaped: "JSON",
  base64: "Base64",
  hex: "Hex",
  gzip: "Gzip",
  zlib: "Zlib",
}

/** One moment of taking the disguise off. */
export interface PeelStage {
  label: string
  /** What was there; `null` when it could not be shown. */
  value: string | null
  text: string
  /** The marker, with nothing over it. */
  bare: boolean
}

/** From what left the browser to the address, one disguise at a time. */
export function stagesOf(way: Way, marker: string, t: Dictionary) {
  const stages: PeelStage[] = way.steps
    .filter((step) => step !== "plain")
    .map((step, i) => ({
      label: i
        ? fill(t.without, { layer: LAYER_NAMES[way.steps[i - 1]] ?? "" })
        : t.asSent,
      value: way.seen[i],
      text:
        step in t.layers ? t.layers[step as keyof typeof t.layers] : t.hashed,
      bare: false,
    }))
  const hashed = way.steps.at(-1) !== "plain"
  stages.push({
    label: t.bare,
    value: marker,
    text: hashed ? t.recognised : t.readable,
    bare: true,
  })
  return stages
}

/** Whether somebody looking at the traffic would see the address. */
export const isDisguised = ({ steps }: Way) =>
  steps.some((step) => step !== "plain" && step !== "url")
