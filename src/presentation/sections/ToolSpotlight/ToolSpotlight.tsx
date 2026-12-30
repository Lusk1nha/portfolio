import { ArrowRightIcon, CheckIcon } from "@phosphor-icons/react"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { localizedPath } from "@/domain/value-objects/Language"
import { DEMOS, type Tool } from "./demos"
import { ToolDemo } from "./ToolDemo"

/**
 * The tool is a document of its own, with its own rules: a plain link, which
 * loads it, and never a route of the app.
 */
export function ToolSpotlight({ tool }: { tool: Tool }) {
  const { t, language } = useLanguage()
  const { name } = DEMOS[tool]
  const words = t.tools[tool]

  return (
    <section
      aria-labelledby={`${name}-title`}
      className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 xl:px-0"
    >
      <div className="min-w-0">
        <p className="text-[13px] text-(--muted)">{name}</p>
        <h2
          id={`${name}-title`}
          className="mt-2 text-3xl leading-[1.08] font-extrabold text-balance text-(--fg) sm:text-5xl"
        >
          {words.tagline}
        </h2>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-(--fg)">
          {words.text}
        </p>
        <ul className="mt-5 grid gap-1.5 text-[13px] text-(--muted)">
          {words.points.map((point) => (
            <li key={point} className="flex items-center gap-2">
              <CheckIcon size={14} aria-hidden className="text-(--accent)" />
              {point}
            </li>
          ))}
        </ul>
        <a
          href={localizedPath(language, `/${name}`)}
          className={buttonClass({ variant: "default", className: "mt-7" })}
        >
          {words.open}
          <ArrowRightIcon size={16} aria-hidden />
        </a>
      </div>
      <ToolDemo tool={tool} />
    </section>
  )
}
