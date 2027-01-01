import { useCatalog } from "@/presentation/hooks/useCatalog"
import { useMemo, type ReactNode } from "react"
import { PrinterIcon } from "@phosphor-icons/react"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useSeo } from "@/presentation/hooks/useSeo"
import { useToday } from "@/presentation/hooks/useToday"
import { getYearsLabel } from "@/domain/value-objects/YearsOfExperience"
import { SITE } from "@/infrastructure/data/site.data"
import { STACK_ITEMS } from "@/infrastructure/data/stack.data"
import { CvDownloadButton } from "@/presentation/pdf/CvDownloadButton"
import type { Experience } from "@/domain/entities/Experience"
import type { StackGroup } from "@/domain/entities/StackItem"

const STACK_GROUP_ORDER: StackGroup[] = [
  "frontend",
  "backend",
  "ai",
  "architecture",
  "tools",
]

const SEE_ALSO = [
  { label: SITE.email, href: `mailto:${SITE.email}` },
  { label: "linkedin.com/in/olucaspedro", href: SITE.linkedin },
  { label: "github.com/Lusk1nha", href: SITE.github },
]

const month = (date: string) => date.split("-").reverse().join("/")

/** A man page section: a flush heading and an indented body. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 print:mt-4">
      <h2 className="font-mono text-[14px] font-bold text-(--fg) uppercase">
        {title}
      </h2>
      <div className="mt-2 pl-5 sm:pl-10">{children}</div>
    </section>
  )
}

function Entry({ exp, present }: { exp: Experience; present: string }) {
  return (
    <div className="mt-5 first:mt-0 print:break-inside-avoid">
      <h3 className="font-mono text-[14px] font-bold text-(--fg)">
        {exp.role}, {exp.company}
      </h3>
      <p className="text-[13px]">
        {month(exp.startDate)} — {exp.endDate ? month(exp.endDate) : present} ·{" "}
        {exp.location} · {exp.modality}
      </p>
      <p className="mt-2">{exp.description}</p>
      <ul className="mt-1">
        {exp.highlights.map((highlight) => (
          <li key={highlight} className="flex gap-2">
            <span aria-hidden>•</span>
            {highlight}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[13px]">{exp.stack.join(", ")}</p>
    </div>
  )
}

export function CvPage() {
  const today = useToday()
  const locale = useLanguage()
  const { t, language } = locale
  const { experiences, interludes } = useCatalog()

  useSeo({
    ...t.seo.cv,
    path: "/cv",
    image: "cv",
  })

  const skills = useMemo(
    () =>
      STACK_GROUP_ORDER.map((group) => ({
        group,
        names: STACK_ITEMS.filter((s) => s.group === group).map((s) => s.name),
      })).filter(({ names }) => names.length > 0),
    []
  )

  const manHead = (
    <p aria-hidden className="flex justify-between text-[13px] text-(--muted)">
      <span>LUCAS(1)</span>
      <span className="max-sm:hidden">{t.cv.title}</span>
      <span>LUCAS(1)</span>
    </p>
  )

  return (
    <div className="px-4 py-12 sm:px-6">
      <div className="mx-auto mb-6 flex max-w-3xl flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-[13px] text-(--muted)">{t.cv.subtitle}</p>
        <div className="flex flex-wrap items-center gap-2">
          <CvDownloadButton {...locale} />
          <button
            type="button"
            onClick={() => window.print()}
            className="selectable flex min-h-11 cursor-pointer items-center gap-1.5 rounded-sm border border-(--muted) px-3 text-[13px] text-(--fg)"
          >
            <PrinterIcon size={13} aria-hidden />
            {t.cv.print}
          </button>
        </div>
      </div>

      <article className="mx-auto max-w-3xl text-[14px] leading-relaxed text-(--muted)">
        {manHead}

        <Section title={t.cv.man.name}>
          <h1 className="inline text-[14px] font-bold text-(--fg)">
            {SITE.name}
          </h1>{" "}
          — {t.hero.title}, {t.hero.location}
        </Section>

        <Section title={t.cv.summary.title}>
          <p>
            {t.cv.summary.text.replace(
              "{years}",
              getYearsLabel(language, today)
            )}
          </p>
        </Section>

        <Section title={t.cv.experience.title}>
          {experiences.map((exp) => (
            <Entry key={exp.id} exp={exp} present={t.experience.present} />
          ))}
          {interludes.map((item) => (
            <p key={item.id} className="mt-5">
              {month(item.startDate)} — {month(item.endDate)} · {item.title}
            </p>
          ))}
        </Section>

        <Section title={t.cv.education.title}>
          <h3 className="font-mono text-[14px] font-bold text-(--fg)">
            {t.cv.education.degree}
          </h3>
          <p>
            {t.cv.education.institution} · {t.cv.education.period}
          </p>
        </Section>

        <Section title={t.cv.skills.title}>
          <dl>
            {skills.map(({ group, names }) => (
              <div key={group} className="sm:flex sm:gap-3">
                <dt className="shrink-0 text-(--fg) sm:w-40">
                  {t.stack.groups[group]}
                </dt>
                <dd>{names.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title={t.cv.languages.title}>
          <p>{t.cv.languages.portuguese}</p>
          <p>{t.cv.languages.english}</p>
        </Section>

        <Section title={t.cv.man.see_also}>
          <ul>
            {SEE_ALSO.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  className="selectable inline-flex min-h-11 items-center rounded-sm px-1 text-(--fg) underline underline-offset-4 print:min-h-0"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <div className="mt-8">{manHead}</div>
      </article>

      <style>{`
        @media print {
          body { background: white !important; color: #111 !important; }
          header, footer, .chrome-status, .print\\:hidden { display: none !important; }
          article, article * { color: #111 !important; }
          @page { margin: 1.5cm; size: A4; }
        }
      `}</style>
    </div>
  )
}
