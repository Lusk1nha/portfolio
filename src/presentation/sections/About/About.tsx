import {
  SealCheckIcon,
  RocketIcon,
  UsersThreeIcon,
  GraduationCapIcon,
} from "@phosphor-icons/react"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { getYearsOfExperience } from "@/domain/value-objects/YearsOfExperience"

export function About() {
  const { t } = useLanguage()
  const outcomes = [
    { value: "~5x", label: t.about.outcomes.throughput },
    { value: "~70%", label: t.about.outcomes.response },
    { value: `${getYearsOfExperience()}+`, label: t.about.outcomes.years },
  ]
  const pillars = [
    { icon: RocketIcon, ...t.about.pillars.performance },
    { icon: SealCheckIcon, ...t.about.pillars.quality },
    { icon: UsersThreeIcon, ...t.about.pillars.leadership },
  ]

  return (
    <section aria-labelledby="about-title" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          id="about-title"
          title={t.about.title}
          subtitle={t.about.subtitle}
        />

        <dl className="reveal mb-6 grid divide-y divide-(--border) rounded-sm border border-(--border) bg-(--surface) sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {outcomes.map(({ value, label }) => (
            <div
              key={value}
              className="flex items-center gap-4 p-5 sm:flex-col sm:items-start sm:gap-1 sm:p-6"
            >
              <dt className="order-2 text-[13px] leading-relaxed text-(--muted)">
                {label}
              </dt>
              <dd className="order-1 w-20 shrink-0 text-3xl font-bold text-(--accent) sm:w-auto sm:text-4xl">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-4 md:grid-cols-3">
          {pillars.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="reveal rounded-sm border border-t-2 border-(--border) border-t-(--accent) bg-(--surface) p-5"
            >
              <h3 className="mb-3 flex items-center gap-2 text-[15px] font-semibold text-(--fg)">
                <Icon
                  size={18}
                  aria-hidden
                  className="shrink-0 text-(--accent)"
                />
                {title}
              </h3>
              <p className="text-[14px] leading-relaxed text-(--muted)">
                {description}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-6 flex items-center gap-2.5 rounded-sm border border-(--border) bg-(--surface) px-4 py-3 text-[13px] text-(--muted)">
          <GraduationCapIcon
            size={16}
            aria-hidden
            className="shrink-0 text-(--accent)"
          />
          {t.about.formation}
        </p>
      </div>
    </section>
  )
}
