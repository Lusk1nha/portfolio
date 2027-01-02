import { CountUp } from "@/presentation/components/shared/CountUp/CountUp"
import {
  GraduationCapIcon,
  HeartIcon,
  TranslateIcon,
} from "@phosphor-icons/react"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useToday } from "@/presentation/hooks/useToday"
import { getYearsOfExperience } from "@/domain/value-objects/YearsOfExperience"

export function About() {
  const { t } = useLanguage()
  const today = useToday()
  const outcomes = [
    { value: "~5x", label: t.about.outcomes.throughput },
    { value: "~70%", label: t.about.outcomes.response },
    { value: `${getYearsOfExperience(today)}+`, label: t.about.outcomes.years },
  ]
  const { running, coffee, gaming, title } = t.about.beyond
  const facts = [
    { icon: GraduationCapIcon, text: t.about.formation },
    { icon: TranslateIcon, text: t.hero.languages },
    {
      icon: HeartIcon,
      text: `${title}: ${[running, coffee, gaming].join(" · ")}`,
    },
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
              <dd className="order-1 w-20 shrink-0 text-3xl font-bold text-(--accent) tabular-nums sm:w-auto sm:text-4xl">
                <CountUp>{value}</CountUp>
              </dd>
            </div>
          ))}
        </dl>

        <ul className="space-y-2">
          {facts.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-start gap-2.5 text-[14px] leading-relaxed text-(--muted)"
            >
              <Icon
                size={16}
                aria-hidden
                className="mt-1 shrink-0 text-(--accent)"
              />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
