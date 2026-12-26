import { Fragment, lazy } from "react"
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
import { WhenVisible } from "@/presentation/components/ui/WhenVisible/WhenVisible"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { formatMonth } from "@/presentation/utils/formatMonth"
import { localText, localTextArray } from "@/domain/value-objects/LocalText"
import { CAREER_INTERLUDES } from "@/infrastructure/data/experiences.data"
import { StaticExperienceRepository } from "@/infrastructure/repositories/StaticExperienceRepository"
import { GetExperiences } from "@/application/use-cases/GetExperiences"
import type { CareerInterlude, Experience } from "@/domain/entities/Experience"

const ExperienceGantt = lazy(() =>
  import("@/presentation/components/ui/ExperienceGantt/ExperienceGantt").then(
    (m) => ({ default: m.ExperienceGantt })
  )
)

const repository = new StaticExperienceRepository()
const getExperiences = new GetExperiences(repository)

/** The interlude that sits between a role and the older one listed after it. */
function interludeBefore(role: Experience, older?: Experience) {
  return CAREER_INTERLUDES.find(
    (i) =>
      older?.endDate &&
      i.startDate >= older.endDate &&
      i.endDate <= role.startDate
  )
}

function Period({ start, end }: { start: string; end: string | null }) {
  const { t, language } = useLanguage()
  return (
    <>
      <time dateTime={start}>{formatMonth(start, language)}</time>
      {" – "}
      {end ? (
        <time dateTime={end}>{formatMonth(end, language)}</time>
      ) : (
        t.experience.present
      )}
    </>
  )
}

function InterludeRow({ interlude }: { interlude: CareerInterlude }) {
  const { language } = useLanguage()
  return (
    <li className="relative pb-6 pl-7">
      <span className="absolute top-1 left-0 size-3 rounded-full border border-dashed border-(--muted) bg-(--bg)" />
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-(--muted)">
        <span className="flex items-center gap-1.5">
          <BookOpenTextIcon size={14} aria-hidden />
          {localText(interlude.title, language)}
        </span>
        <span>
          <Period start={interlude.startDate} end={interlude.endDate} />
        </span>
      </p>
    </li>
  )
}

function RoleCard({ exp, compact }: { exp: Experience; compact: boolean }) {
  const { t, language } = useLanguage()
  const current = exp.endDate === null
  const Heading = compact ? "h3" : "h2"
  const detailed = !compact || current

  return (
    <li className="relative pb-6 pl-7">
      <span
        className={`absolute top-5 left-0 size-3 rounded-full border-2 border-(--accent) ${
          current ? "bg-(--accent)" : "bg-(--bg)"
        }`}
      />
      <article
        className={`reveal rounded-sm border bg-(--surface) ${
          current ? "border-(--accent)/50" : "border-(--border)"
        } ${detailed ? "p-5 sm:p-6" : "px-5 py-4"}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div>
            <Heading className="text-[15px] font-semibold text-(--fg)">
              {localText(exp.role, language)}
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
              {localText(exp.location, language)} ·{" "}
              {localText(exp.modality, language)}
            </span>
          )}
        </div>

        {exp.outcome && (
          <p className="mt-4 flex items-baseline gap-3 border-l-2 border-(--accent) pl-4">
            <span className="shrink-0 text-2xl font-bold text-(--accent)">
              {exp.outcome.value}
            </span>
            <span className="text-[13px] leading-relaxed text-(--fg)">
              {localText(exp.outcome.label, language)}
            </span>
          </p>
        )}

        {detailed && (
          <>
            <p className="mt-4 max-w-3xl text-[14px] leading-relaxed text-(--muted)">
              {localText(exp.description, language)}
            </p>
            <ul className="mt-3 max-w-3xl space-y-2">
              {localTextArray(exp.highlights, language).map((highlight) => (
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
    </li>
  )
}

/**
 * Career timeline. The compact variant still lists every role, so the years of
 * experience add up on the home page; it only shortens the past ones.
 */
export function ExperienceTimeline({ compact = false }: { compact?: boolean }) {
  const { t, language } = useLanguage()
  const experiences = getExperiences.execute()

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
          <div className="mb-8 overflow-hidden rounded-sm border border-(--border) bg-(--surface) font-mono">
            <div className="flex items-center gap-2 border-b border-(--border) px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-3 text-[12px] text-(--muted)">
                {t.experience.timeline_chart}
              </span>
            </div>
            <div className="p-4 pl-1">
              <WhenVisible height={experiences.length * 40}>
                <ExperienceGantt
                  experiences={experiences}
                  levelLabels={t.experience.level}
                  presentLabel={t.experience.present}
                  language={language}
                />
              </WhenVisible>
            </div>
          </div>
        )}

        <ol className="relative before:absolute before:top-6 before:bottom-10 before:left-[5.5px] before:w-px before:bg-linear-to-b before:from-(--accent) before:to-(--border)">
          {experiences.map((exp, i) => {
            const interlude = interludeBefore(exp, experiences[i + 1])
            return (
              <Fragment key={exp.id}>
                <RoleCard exp={exp} compact={compact} />
                {interlude && <InterludeRow interlude={interlude} />}
              </Fragment>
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
