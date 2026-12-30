import type { Dictionary } from "../i18n"

/** Where the start screen's link lands. */
export const BRIEFING_ID = "about"

/** What this is, why it exists and what it helps with, for who just arrived. */
export function Briefing({ t }: { t: Dictionary }) {
  return (
    <section
      id={BRIEFING_ID}
      aria-labelledby={`${BRIEFING_ID}-title`}
      className="mx-auto max-w-7xl scroll-mt-15 px-4 pt-8 pb-6 sm:px-6 lg:px-12"
    >
      <h2
        id={`${BRIEFING_ID}-title`}
        className="mb-5 text-2xl font-extrabold lg:text-3xl"
      >
        {t.aboutTitle}
      </h2>
      <dl className="grid gap-5 lg:grid-cols-3 lg:gap-8">
        {t.about.map(([question, answer]) => (
          <div key={question} className="border-l-2 border-accent pl-4">
            <dt className="text-xs font-bold text-accent">{question}</dt>
            <dd className="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-pretty">
              {answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
