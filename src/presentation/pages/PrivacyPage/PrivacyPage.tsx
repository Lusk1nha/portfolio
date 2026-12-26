import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { useSeo } from "@/presentation/hooks/useSeo"
import {
  PRIVACY,
  PRIVACY_LINKS,
  PRIVACY_UPDATED,
} from "@/infrastructure/data/privacy.data"
import { SITE } from "@/infrastructure/data/site.data"

const linkClass = "text-(--accent) underline underline-offset-4"

export function PrivacyPage() {
  const { language } = useLanguage()
  const text = PRIVACY[language]

  useSeo({
    title: "Privacy",
    localTitle: text.title,
    description:
      "What lucaspedro.dev records about a visit and why: Microsoft Clarity, Vercel analytics, the contact form and what stays in your browser.",
    path: "/privacy",
  })

  return (
    <article className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          as="h1"
          title={text.title}
          subtitle="$ cat privacy.md"
          className="mb-8"
        />
        <p className="max-w-3xl text-[17px] leading-relaxed text-(--fg)">
          {text.intro}
        </p>
        <p className="mt-3 text-[13px] text-(--muted)">
          {text.updated}:{" "}
          <time dateTime={PRIVACY_UPDATED}>{PRIVACY_UPDATED}</time>
        </p>

        <div className="mt-12 max-w-3xl space-y-12">
          {text.sections.map(({ title, items }) => (
            <section key={title}>
              <h2 className="mb-4 text-xl font-bold text-(--fg)">{title}</h2>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-[15px] leading-relaxed text-(--muted)"
                  >
                    <span aria-hidden className="shrink-0 text-(--accent)">
                      ▸
                    </span>
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <div className="space-y-4 border-t border-(--border) pt-6 text-[15px] leading-relaxed text-(--muted)">
            <p>
              Email:{" "}
              <a href={`mailto:${SITE.email}`} className={linkClass}>
                {SITE.email}
              </a>
            </p>
            <p>
              {text.links}:{" "}
              {PRIVACY_LINKS.map(({ label, href }, i) => (
                <span key={label}>
                  {i > 0 && " · "}
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {label}
                  </a>
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}
