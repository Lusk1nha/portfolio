import { useState, useRef, useEffect } from "react"
import { useLocation } from "react-router-dom"
import { CaretDownIcon } from "@phosphor-icons/react"
import { Flag } from "@/presentation/components/ui/Flag/Flag"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import {
  HTML_LANG,
  type Language,
  localizedPath,
} from "@/domain/value-objects/Language"

const LANG_OPTIONS: { code: Language; label: string; native: string }[] = [
  { code: "pt", label: "Português", native: "PT" },
  { code: "en", label: "English", native: "EN" },
  { code: "es", label: "Español", native: "ES" },
  { code: "fr", label: "Français", native: "FR" },
  { code: "zh", label: "简体中文", native: "中文" },
]

/** Read by the inline script in index.html, which sends returning visitors on. */
function rememberLanguage(language: Language) {
  localStorage.setItem("portfolio:language", language)
}

export function LanguageToggle() {
  const { language } = useLanguage()
  const { pathname, search, hash } = useLocation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    if (!open) return
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handler)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [open])

  const current = LANG_OPTIONS.find((l) => l.code === language)!

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={`${current.native}, language: ${current.label}`}
        aria-expanded={open}
        className="flex h-full min-w-11 items-center justify-center gap-1.5 px-3 text-[13px] font-medium text-(--muted) hover:text-(--fg)"
      >
        {/* No room for it next to the logo on the narrowest phones */}
        <Flag language={language} className="max-[359px]:hidden" />
        <span lang={HTML_LANG[language]}>{current.native}</span>
        <CaretDownIcon
          size={10}
          className="transition-transform"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>

      {open && (
        <div className="absolute top-full right-0 z-50 mt-2 min-w-40 overflow-hidden rounded-sm border border-(--border) bg-(--surface) shadow-lg">
          {LANG_OPTIONS.map((lang) => {
            const active = lang.code === language
            return (
              // A plain link: each language is its own prerendered page.
              <a
                key={lang.code}
                href={localizedPath(lang.code, pathname) + search + hash}
                hrefLang={HTML_LANG[lang.code]}
                lang={HTML_LANG[lang.code]}
                aria-current={active ? "true" : undefined}
                onClick={() => rememberLanguage(lang.code)}
                className="flex w-full items-center justify-between gap-4 px-3 py-3 text-left text-[13px] transition-colors hover:bg-(--surface-2)"
                style={{
                  color: active ? "var(--accent)" : "var(--muted)",
                }}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  <Flag language={lang.code} />
                  {lang.native}
                </span>
                <span>{lang.label}</span>
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
