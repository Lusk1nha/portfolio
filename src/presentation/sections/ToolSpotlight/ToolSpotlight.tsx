import { ArrowRightIcon, CheckIcon } from "@phosphor-icons/react"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { localizedPath } from "@/domain/value-objects/Language"

/** Invented values: each line shows one of them turning into its marker. */
const LINES = [
  ["user=", "ana@exemplo.com", "[EMAIL_1]"],
  ["password=", "S3nh4!Forte", "[SECRET_1]"],
  ["cpf=", "529.982.247-25", "[CPF_1]"],
  ["token=", "ghp_9fK2mQ7xLp", "[GITHUB_TOKEN_1]"],
]

function Demo() {
  return (
    <div
      aria-hidden
      className="overflow-hidden rounded-sm border border-(--border) bg-(--bg) font-mono text-[13px]"
    >
      <p className="border-b border-(--border) px-4 py-2 text-(--muted)">
        app.log
      </p>
      <ul className="grid gap-2 p-4">
        {LINES.map(([key, secret, marker], i) => (
          <li
            key={marker}
            className="swap flex whitespace-nowrap"
            style={{ "--i": i } as React.CSSProperties}
          >
            <span className="text-(--muted)">{key}</span>
            {/* Both in one cell, so the line never changes its width. */}
            <span className="grid">
              <span className="swap-out col-start-1 row-start-1 text-(--destructive)">
                {secret}
              </span>
              <span className="swap-in col-start-1 row-start-1 font-bold text-(--accent)">
                {marker}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * The tool is a document of its own, with its own rules: a plain link, which
 * loads it, and never a route of the app.
 */
export function ToolSpotlight() {
  const { t, language } = useLanguage()

  return (
    <section
      aria-labelledby="limpa-log-title"
      className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 xl:px-0"
    >
      <div className="min-w-0">
        <p className="text-[13px] text-(--muted)">limpa-log</p>
        <h2
          id="limpa-log-title"
          className="mt-2 text-3xl leading-[1.08] font-extrabold text-balance text-(--fg) sm:text-5xl"
        >
          {t.tools.tagline}
        </h2>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-(--fg)">
          {t.tools.text}
        </p>
        <ul className="mt-5 grid gap-1.5 text-[13px] text-(--muted)">
          {t.tools.points.map((point) => (
            <li key={point} className="flex items-center gap-2">
              <CheckIcon size={14} aria-hidden className="text-(--accent)" />
              {point}
            </li>
          ))}
        </ul>
        <a
          href={localizedPath(language, "/limpa-log")}
          className={buttonClass({ variant: "default", className: "mt-7" })}
        >
          {t.tools.open}
          <ArrowRightIcon size={16} aria-hidden />
        </a>
      </div>
      <Demo />
    </section>
  )
}
