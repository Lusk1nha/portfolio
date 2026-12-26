import { HeartIcon } from "@phosphor-icons/react"
import { Logo } from "@/presentation/components/ui/Logo/Logo"
import { useLanguage } from "@/presentation/contexts/LanguageContext"

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="border-t border-(--border) px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="flex items-center gap-2.5 text-[13px] text-(--muted)">
          <Logo className="h-5 w-auto text-(--fg)" />
          lucas.pedro.da.hora &copy; {new Date().getFullYear()}
        </p>
        <p className="flex items-center gap-1.5 text-[13px] text-(--muted)">
          {t.footer.built_with}
          <HeartIcon
            aria-label="love"
            size={11}
            style={{ color: "var(--accent)" }}
            weight="fill"
          />
          React {t.footer.and} TypeScript
        </p>
      </div>
    </footer>
  )
}
