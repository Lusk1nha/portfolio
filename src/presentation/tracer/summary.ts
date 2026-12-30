import { GROUPS, type Destination, type Report } from "@/domain/trace/report"
import { fill, type Dictionary } from "./i18n"
import { isDisguised } from "./stages"

export const sendsLabel = (n: number, t: Dictionary) =>
  fill(n === 1 ? t.sendsOne : t.sends, { n })

/** The line under a destination's name. */
export function noteOf(found: Destination, t: Dictionary): string {
  if (found.sends) {
    const how = isDisguised(found.ways[0]) ? t.disguised : t.legible
    return `${sendsLabel(found.sends, t)}, ${how}`
  }
  if (found.unread.length) {
    return found.unread.map((reason) => t.unread[reason].name).join(", ")
  }
  return t.read
}

/** The result as text, for a message or a file. */
export function summary(report: Report, example: boolean, t: Dictionary) {
  const lines = [
    fill(t.summaryTitle, { site: report.site ?? "?" }) +
      (example ? ` (${t.exampleTag})` : ""),
  ]
  for (const group of GROUPS) {
    const found = report.in(group)
    lines.push("", `${t.groups[group]}: ${found.length}`)
    // What is clean is counted; the names would bury the ones that matter.
    if (group === "clean") continue
    lines.push(...found.map((one) => `- ${one.host} (${noteOf(one, t)})`))
  }
  return [...lines, "", t.fair].join("\n")
}
