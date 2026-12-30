import { useState, useRef, useEffect } from "react"
import { useLocation } from "react-router-dom"
import { CaretDownIcon } from "@phosphor-icons/react"
import { Flag } from "@/presentation/components/ui/Flag/Flag"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { rememberLanguage } from "@/presentation/utils/rememberLanguage"
import {
  HTML_LANG,
  LANGUAGE_REGISTRY,
  LANGUAGES,
  localizedPath,
} from "@/domain/value-objects/Language"
import { Sheet } from "../Sheet/Sheet"
import { usePhone } from "../Sheet/usePhone"

export function LanguageToggle() {
  const { language, t } = useLanguage()
  const phone = usePhone()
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

  const current = LANGUAGE_REGISTRY[language]
  const links = LANGUAGES.map((code) => {
    const lang = LANGUAGE_REGISTRY[code]
    const active = code === language
    return (
      // A plain link: each language is its own prerendered page.
      <a
        key={code}
        href={localizedPath(code, pathname) + search + hash}
        hrefLang={HTML_LANG[code]}
        lang={HTML_LANG[code]}
        aria-current={active ? "true" : undefined}
        onClick={() => rememberLanguage(code)}
        className="selectable flex min-h-11 w-full items-center justify-between gap-4 rounded-sm px-3 py-3 text-left text-[13px] text-(--muted)"
      >
        <span className="flex items-center gap-2.5 font-medium">
          <Flag language={code} />
          {lang.short}
        </span>
        <span>{lang.name}</span>
      </a>
    )
  })

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={`${current.short}, language: ${current.name}`}
        aria-expanded={open}
        className="flex h-full min-w-11 items-center justify-center gap-1.5 px-3 text-[13px] font-medium text-(--muted) hover:text-(--fg)"
      >
        {/* No room for it next to the logo on the narrowest phones */}
        <Flag language={language} className="max-[359px]:hidden" />
        <span lang={HTML_LANG[language]}>{current.short}</span>
        <CaretDownIcon
          size={10}
          className="transition-transform"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>

      {open &&
        (phone ? (
          <Sheet
            title={t.language.title}
            closeLabel={t.theme.close}
            close={() => setOpen(false)}
          >
            {links}
          </Sheet>
        ) : (
          <div className="absolute top-full right-0 z-50 mt-2 min-w-40 overflow-hidden rounded-sm border border-(--border) bg-(--surface) shadow-lg">
            {links}
          </div>
        ))}
    </div>
  )
}
