import type { Experience, ExperienceLevel } from "@/domain/entities/Experience"
import type { Language } from "@/domain/value-objects/Language"
import { formatMonth } from "@/presentation/utils/formatMonth"

const LEVEL_COLOR: Record<ExperienceLevel, string> = {
  intern: "var(--muted)",
  junior: "var(--warning)",
  mid: "var(--accent)",
  senior: "var(--success)",
}

function monthIndex(date: string): number {
  const [year, month] = date.split("-").map(Number)
  return year * 12 + (month - 1)
}

interface ExperienceGanttProps {
  experiences: Experience[]
  levelLabels: Record<ExperienceLevel, string>
  presentLabel: string
  language: Language
}

/**
 * Plain HTML, so it is in the prerendered page and never paints empty. The
 * scale runs from the first role to the current month.
 */
export function ExperienceGantt({
  experiences,
  levelLabels,
  presentLabel,
  language,
}: ExperienceGanttProps) {
  const today = new Date()
  const now = today.getFullYear() * 12 + today.getMonth()
  const sorted = [...experiences].sort(
    (a, b) => monthIndex(a.startDate) - monthIndex(b.startDate)
  )
  const min = monthIndex(sorted[0].startDate)
  const percent = (months: number) => `${(months / (now - min)) * 100}%`

  const years: number[] = []
  for (let year = Math.ceil(min / 12); year * 12 < now; year++) years.push(year)

  return (
    <div className="relative">
      <div aria-hidden className="absolute inset-0 bottom-6">
        {years.map((year) => (
          <span
            key={year}
            className="absolute inset-y-0 w-px bg-(--border)"
            style={{ left: percent(year * 12 - min) }}
          />
        ))}
      </div>

      <ol className="relative space-y-4">
        {sorted.map(({ id, company, level, startDate, endDate }) => {
          const start = monthIndex(startDate)
          const end = endDate ? monthIndex(endDate) : now
          return (
            <li key={id}>
              <p className="flex flex-wrap justify-between gap-x-4 text-[13px] leading-5">
                <span className="bg-(--surface) pr-1 text-(--fg)">
                  {company} · {levelLabels[level]}
                </span>
                <span className="bg-(--surface) text-(--muted) sm:pl-1">
                  {formatMonth(startDate, language)} —{" "}
                  {endDate ? formatMonth(endDate, language) : presentLabel}
                </span>
              </p>
              <div
                aria-hidden
                className="mt-1.5 h-2.5 rounded-sm"
                style={{
                  marginLeft: percent(start - min),
                  width: percent(Math.max(end - start, 1)),
                  background: LEVEL_COLOR[level],
                }}
              />
            </li>
          )
        })}
      </ol>

      <div aria-hidden className="relative mt-3 h-5 text-[13px] text-(--muted)">
        {years.map((year) => (
          <span
            key={year}
            className="absolute -translate-x-1/2"
            style={{ left: percent(year * 12 - min) }}
          >
            {year}
          </span>
        ))}
      </div>
    </div>
  )
}
