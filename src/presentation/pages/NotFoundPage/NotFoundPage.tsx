import { Link, useLocation } from "react-router-dom"
import { useHydrated } from "@/presentation/hooks/useHydrated"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { useSeo } from "@/presentation/hooks/useSeo"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"

export function NotFoundPage() {
  const location = useLocation()
  // One 404.html answers every unknown path, so the real one is only known here.
  const pathname = useHydrated() ? location.pathname : "?"

  const { t } = useLanguage()

  useSeo({
    title: "Page not found",
    localTitle: t.not_found.title,
    path: "/404",
    noindex: true,
  })

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-lg">
        <div className="rounded-sm border border-(--border) bg-(--surface) p-6 font-mono">
          {/* Chrome */}
          <div className="mb-5 flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-red-500/70" />
            <span className="size-2.5 rounded-full bg-yellow-500/70" />
            <span className="size-2.5 rounded-full bg-green-500/70" />
            <span className="ml-2 text-[13px] text-(--muted)">bash — 404</span>
          </div>

          {/* Terminal output */}
          <div className="space-y-1.5 text-[13px]">
            <p className="text-(--muted)">
              <span style={{ color: "var(--accent)" }}>$</span> cd {pathname}
            </p>
            <h1 className="text-(--destructive)">
              bash: cd: {pathname}: {t.not_found.error}
            </h1>
            <p className="text-(--muted)">
              <span style={{ color: "var(--accent)" }}>$</span> ls ~/pages
            </p>
            <p style={{ color: "var(--accent)" }}>
              home/ projects/ experience/ stack/ clients/ contact/ cv/
            </p>
            <p className="flex items-center gap-1.5 text-(--muted)">
              <span style={{ color: "var(--accent)" }}>$</span>
              <span
                className="blink inline-block h-3.5 w-1.5 rounded-sm"
                style={{ background: "var(--accent)" }}
              />
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/"
              className={buttonClass({ variant: "default", size: "md" })}
            >
              {t.not_found.home}
            </Link>
            <Link
              to="/projects"
              className={buttonClass({ variant: "outline", size: "md" })}
            >
              ls ~/projects
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
