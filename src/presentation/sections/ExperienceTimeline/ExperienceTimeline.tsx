import { careerLog } from "@/domain/career/log"
import { GraphRow } from "@/presentation/components/experience/GraphRow"
import { Period } from "@/presentation/components/experience/Period"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  BookOpenTextIcon,
  CalendarIcon,
  MapPinIcon,
} from "@phosphor-icons/react"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { Tag } from "@/presentation/components/ui/Tag/Tag"
import { Badge } from "@/presentation/components/ui/Badge/Badge"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import type { CareerInterlude, Experience } from "@/domain/entities/Experience"

function InterludeRow({ interlude }: { interlude: CareerInterlude }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-(--muted)">
      <span className="flex items-center gap-1.5">
        <BookOpenTextIcon size={14} aria-hidden />
        {interlude.title}
      </span>
      <span>
        <Period start={interlude.startDate} end={interlude.endDate} />
      </span>
    </p>
  )
}

function RoleCard({ exp, compact }: { exp: Experience; compact: boolean }) {
  const { t } = useLanguage()
  const current = exp.endDate === null
  const Heading = compact ? "h3" : "h2"
  const detailed = !compact || current

  return (
    <article
      className={`reveal rounded-sm border bg-(--surface) ${
        current ? "border-(--accent)/50" : "border-(--border)"
      } ${detailed ? "p-5 sm:p-6" : "px-5 py-4"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <Heading className="text-[15px] font-semibold text-(--fg)">
            {exp.role}
          </Heading>
          <p className="text-[14px] font-medium text-(--accent)">
            {exp.company}
          </p>
        </div>
        {detailed && (
          <Badge variant={current ? "accent" : "muted"}>
            {t.experience.level[exp.level]}
          </Badge>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-(--muted)">
        <span className="flex items-center gap-1.5">
          <CalendarIcon size={13} aria-hidden />
          <span>
            <Period start={exp.startDate} end={exp.endDate} />
          </span>
        </span>
        {detailed && (
          <span className="flex items-center gap-1.5">
            <MapPinIcon size={13} aria-hidden />
            {exp.location} · {exp.modality}
          </span>
        )}
      </div>

      {exp.outcome && (
        <p className="mt-4 flex items-baseline gap-3 border-l-2 border-(--accent) pl-4">
          <span className="shrink-0 text-2xl font-bold text-(--accent)">
            {exp.outcome.value}
          </span>
          <span className="text-[13px] leading-relaxed text-(--fg)">
            {exp.outcome.label}
          </span>
        </p>
      )}

      {detailed && (
        <>
          <p className="mt-4 max-w-3xl text-[14px] leading-relaxed text-(--muted)">
            {exp.description}
          </p>
          <ul className="mt-3 max-w-3xl space-y-2">
            {exp.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-2.5 text-[14px] leading-relaxed text-(--muted)"
              >
                <span aria-hidden className="shrink-0 text-(--accent)">
                  ▸
                </span>
                {highlight}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {exp.stack.map((tech) => (
              <Tag key={tech}>{tech}</Tag>
            ))}
          </div>
        </>
      )}
    </article>
  )
}

/**
 * Career timeline. The compact variant still lists every role, so the years of
 * experience add up on the home page; it only shortens the past ones.
 */
export function ExperienceTimeline({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage()
  const { experiences, interludes } = useCatalog()
  const log = careerLog(experiences, interludes)

  return (
    <section aria-labelledby="experience-title" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          id="experience-title"
          as={compact ? "h2" : "h1"}
          title={t.experience.title}
          subtitle={t.experience.subtitle}
        />

        {!compact && (
          <p aria-hidden className="mb-6 text-[13px] text-(--muted)">
            $ git log --graph --career
          </p>
        )}

        <ol>
          {log.map((entry, i) => {
            const last = i === log.length - 1
            if (entry.kind === "role") {
              return (
                <GraphRow
                  key={entry.role.id}
                  node={entry.role.endDate ? "commit" : "head"}
                  last={last}
                >
                  <RoleCard exp={entry.role} compact={compact} />
                </GraphRow>
              )
            }
            if (entry.kind === "interlude") {
              return (
                <GraphRow key={entry.interlude.id} node="gap" last={last}>
                  <InterludeRow interlude={entry.interlude} />
                </GraphRow>
              )
            }
            return (
              <GraphRow
                key={`${entry.company}-${entry.to}`}
                node="merge"
                last={last}
              >
                <p className="pl-1 text-[13px] text-(--muted)">
                  <span className="text-(--accent)">merge</span>{" "}
                  {t.experience.level[entry.from]} →{" "}
                  {t.experience.level[entry.to]} · {entry.company}
                </p>
              </GraphRow>
            )
          })}
        </ol>

        {compact && (
          <Link
            to="/experience"
            className="inline-flex items-center gap-1.5 py-2 text-[13px] text-(--accent) underline-offset-4 hover:underline"
          >
            {t.experience.view_all}
            <ArrowRightIcon size={13} aria-hidden />
          </Link>
        )}
      </div>
    </section>
  )
}
