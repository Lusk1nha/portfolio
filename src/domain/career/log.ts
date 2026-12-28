import type { ExperienceLevel } from "@/domain/entities/Experience"

export interface Role {
  readonly company: string
  readonly level: ExperienceLevel
  readonly startDate: string
  readonly endDate: string | null
}

export interface Span {
  readonly startDate: string
  readonly endDate: string
}

export type LogEntry<R, I> =
  | { readonly kind: "role"; readonly role: R }
  | {
      readonly kind: "promotion"
      readonly company: string
      readonly from: ExperienceLevel
      readonly to: ExperienceLevel
    }
  | { readonly kind: "interlude"; readonly interlude: I }

/**
 * The career as a history, newest first: each role, a merge where the level rose
 * inside a company, and the stretches between jobs.
 */
export function careerLog<R extends Role, I extends Span>(
  roles: readonly R[],
  interludes: readonly I[]
): LogEntry<R, I>[] {
  return roles.flatMap((role, i) => {
    const older = roles[i + 1]
    const entries: LogEntry<R, I>[] = [{ kind: "role", role }]
    if (!older) return entries

    if (older.company === role.company && older.level !== role.level) {
      entries.push({
        kind: "promotion",
        company: role.company,
        from: older.level,
        to: role.level,
      })
    }
    const interlude = interludes.find(
      (item) =>
        older.endDate &&
        item.startDate >= older.endDate &&
        item.endDate <= role.startDate
    )
    if (interlude) entries.push({ kind: "interlude", interlude })
    return entries
  })
}
