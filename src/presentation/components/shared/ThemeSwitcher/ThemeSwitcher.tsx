import { useState, useRef, useEffect } from "react"
import { SunIcon, MoonIcon } from "@phosphor-icons/react"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useTheme } from "@/presentation/contexts/useTheme"
import type { Theme } from "@/domain/entities/Theme"

function ThemeSwatch({
  theme,
  active,
  onClick,
}: {
  theme: Theme
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      title={theme.label}
      aria-pressed={active}
      className={`group relative flex flex-col gap-1.5 rounded-sm border p-2.5 text-left transition-all ${
        active
          ? "border-(--accent) bg-(--accent)/8"
          : "border-(--border) hover:border-(--accent)/50 hover:bg-(--surface-hover)"
      }`}
    >
      {/* Color preview */}
      <div
        className="flex h-7 w-full overflow-hidden rounded-sm border border-black/10"
        style={{ background: theme.bg }}
      >
        <div className="h-full w-1/2" style={{ background: theme.bg }} />
        <div className="h-full w-1/2" style={{ background: theme.accent }} />
      </div>

      {/* Label */}
      <span
        className={`truncate text-[13px] leading-none font-medium ${
          active ? "text-(--accent)" : "text-(--muted) group-hover:text-(--fg)"
        }`}
      >
        {theme.label}
      </span>

      {/* Active indicator */}
      {active && (
        <span
          className="absolute top-1.5 right-1.5 size-1.5 rounded-full"
          style={{ background: "var(--accent)" }}
        />
      )}
    </button>
  )
}

export function ThemeSwitcher() {
  const { theme, themeData, themes, setTheme } = useTheme()
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const darkThemes = themes.filter((t) => t.signature && t.mode === "dark")
  const lightThemes = themes.filter((t) => t.signature && t.mode === "light")

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const ModeIcon = themeData.mode === "dark" ? MoonIcon : SunIcon

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-full min-w-11 items-center justify-center gap-2 px-3 text-[13px] text-(--muted) hover:text-(--fg)"
        aria-label={`${t.theme.toggle}: ${themeData.label}`}
        aria-expanded={open}
      >
        <ModeIcon size={16} className="shrink-0 text-(--accent)" />
        <span className="hidden max-w-28 truncate xl:inline">
          {themeData.label}
        </span>
      </button>

      {open && (
        <div className="rise fixed inset-x-4 top-16 z-50 max-h-[75dvh] overflow-y-auto rounded-sm border border-(--border) bg-(--surface-2) p-3 shadow-2xl sm:absolute sm:inset-x-auto sm:top-12 sm:right-0 sm:w-80">
          {/* Dark group */}
          <div className="mb-3">
            <p className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold tracking-widest text-(--muted) uppercase">
              <MoonIcon size={10} />
              Dark
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {darkThemes.map((t) => (
                <ThemeSwatch
                  key={t.name}
                  theme={t}
                  active={theme === t.name}
                  onClick={() => {
                    setTheme(t.name)
                  }}
                />
              ))}
            </div>
          </div>

          {/* Light group */}
          <div className="border-t border-(--border) pt-3">
            <p className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold tracking-widest text-(--muted) uppercase">
              <SunIcon size={10} />
              Light
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {lightThemes.map((t) => (
                <ThemeSwatch
                  key={t.name}
                  theme={t}
                  active={theme === t.name}
                  onClick={() => {
                    setTheme(t.name)
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
