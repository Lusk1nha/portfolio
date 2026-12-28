import { EXPERIMENTS } from "@/domain/lab/experiments"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useSeo } from "@/presentation/hooks/useSeo"
import { Race } from "@/presentation/lab/Race"

export function LabPage() {
  const { t } = useLanguage()

  useSeo({
    ...t.seo.lab,
    path: "/lab",
    image: "lab",
  })

  return (
    <div className="overflow-x-clip px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle as="h1" title={t.lab.title} subtitle={t.lab.subtitle} />
        <p className="mb-10 max-w-2xl text-[15px] leading-relaxed text-(--muted)">
          {t.lab.intro}
        </p>

        {EXPERIMENTS.map((experiment, i) => {
          const { id, date } = experiment
          const { title, text } = t.lab.experiments[id]
          return (
            <article
              key={id}
              aria-labelledby={id}
              className="not-first-of-type:mt-24"
            >
              <p className="text-[13px] text-(--muted)">
                <time dateTime={date}>{date}</time>
              </p>
              <h2
                id={id}
                className="text-xl font-extrabold text-(--fg) sm:text-2xl"
              >
                {title}
              </h2>
              <p className="mt-2 mb-6 max-w-2xl text-[15px] leading-relaxed text-(--muted)">
                {text}
              </p>
              <Race experiment={experiment} first={i === 0} />
            </article>
          )
        })}
      </div>
    </div>
  )
}
