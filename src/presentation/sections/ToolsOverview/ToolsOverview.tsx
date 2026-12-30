import { ArrowRightIcon } from "@phosphor-icons/react"
import { localizedPath } from "@/domain/value-objects/Language"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { DEMOS, type Tool } from "@/presentation/sections/ToolSpotlight/demos"
import { ToolDemo } from "@/presentation/sections/ToolSpotlight/ToolDemo"

const TOOLS = Object.keys(DEMOS) as Tool[]

/** Every tool side by side, in few words: the rest is on the tools page. */
export function ToolsOverview() {
  const { t, language } = useLanguage()

  return (
    <section aria-labelledby="tools-title" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          id="tools-title"
          title={t.tools.title}
          subtitle={t.tools.subtitle}
        />
        <ul className="grid gap-5 lg:grid-cols-2">
          {TOOLS.map((tool) => {
            const { name } = DEMOS[tool]
            return (
              <li
                key={tool}
                className="flex min-w-0 flex-col rounded-sm border border-(--border) p-4 sm:p-6"
              >
                <p className="text-[13px] text-(--muted)">{name}</p>
                <h3 className="mt-2 mb-5 text-2xl leading-[1.1] font-extrabold text-balance text-(--fg) sm:text-3xl">
                  {t.tools[tool].tagline}
                </h3>
                <div className="mb-6">
                  <ToolDemo tool={tool} />
                </div>
                <a
                  href={localizedPath(language, `/${name}`)}
                  className={buttonClass({
                    variant: "default",
                    className: "mt-auto self-start max-sm:w-full",
                  })}
                >
                  {t.tools[tool].open}
                  <ArrowRightIcon size={16} aria-hidden />
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
