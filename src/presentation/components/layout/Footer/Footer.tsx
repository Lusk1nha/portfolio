import { Link } from "react-router-dom"
import { Logo } from "@/presentation/components/ui/Logo/Logo"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useToday } from "@/presentation/hooks/useToday"

export function Footer() {
  const { t } = useLanguage()
  const year = useToday().getFullYear()

  return (
    <footer className="border-t border-(--border) px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="flex items-center gap-2.5 text-[13px] text-(--muted)">
          <Logo className="h-5 w-auto text-(--fg)" />
          lucas.pedro.da.hora &copy; {year}
        </p>
        <p className="flex items-center gap-1.5 text-[13px] text-(--muted)">
          {t.footer.built_with}
          {/* Phosphor's filled heart. Its component brings all six weights to
              every page. */}
          <svg
            role="img"
            aria-label="love"
            viewBox="0 0 256 256"
            width={11}
            height={11}
            className="text-(--accent)"
            fill="currentColor"
          >
            <path d="M240,102c0,70-103.79,126.66-108.21,129a8,8,0,0,1-7.58,0C119.79,228.66,16,172,16,102A62.07,62.07,0,0,1,78,40c20.65,0,38.73,8.88,50,23.89C139.27,48.88,157.35,40,178,40A62.07,62.07,0,0,1,240,102Z" />
          </svg>
          React {t.footer.and} TypeScript
        </p>
      </div>
      <p className="mx-auto mt-4 max-w-6xl text-center text-[13px] leading-relaxed text-(--muted) sm:text-left">
        {t.footer.recording}{" "}
        <Link
          to="/privacy"
          className="selectable inline-flex min-h-11 items-center rounded-sm px-2 text-(--accent) underline underline-offset-4"
        >
          {t.footer.privacy}
        </Link>
      </p>
    </footer>
  )
}
