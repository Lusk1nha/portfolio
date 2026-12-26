import { useState, useRef, useEffect } from "react"
import { createPortal } from "react-dom"
import { SunIcon, MoonIcon, ShuffleIcon } from "@phosphor-icons/react"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { useTheme } from "@/presentation/contexts/ThemeContext"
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
        className={`truncate text-[12px] leading-none font-medium ${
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
  const { theme, themeData, themes, setTheme, autoCycle, toggleAutoCycle } =
    useTheme()
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  const darkThemes = themes.filter((t) => t.mode === "dark")
  const lightThemes = themes.filter((t) => t.mode === "light")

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

  // Toast whenever the theme changes while auto-cycling
  useEffect(() => {
    if (!autoCycle) return
    setToast(themeData.label)
    const id = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, autoCycle])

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

      {typeof document !== "undefined" &&
        createPortal(
          toast && (
            <div
              className="rise fixed right-6 bottom-6 z-[100] flex items-center gap-2.5 rounded-md border-2 bg-(--surface-2) px-4 py-3 text-sm whitespace-nowrap text-(--fg) shadow-2xl"
              style={{
                borderColor: "var(--accent)",
                boxShadow: "0 0 24px -4px var(--accent)",
              }}
            >
              <span
                className="size-2.5 shrink-0 animate-pulse rounded-full"
                style={{ background: "var(--accent)" }}
              />
              <span className="text-(--muted)">{t.theme.label}:</span>
              <span className="font-semibold text-(--accent)">{toast}</span>
            </div>
          ),
          document.body
        )}

      {open && (
        <div className="rise fixed inset-x-4 top-16 z-50 max-h-[75dvh] overflow-y-auto rounded-sm border border-(--border) bg-(--surface-2) p-3 shadow-2xl sm:absolute sm:inset-x-auto sm:top-12 sm:right-0 sm:w-80">
          <button
            onClick={toggleAutoCycle}
            aria-pressed={autoCycle}
            className={`mb-3 flex h-10 w-full items-center justify-center gap-2 rounded-sm border text-[13px] ${
              autoCycle
                ? "border-(--accent) bg-(--accent)/10 text-(--accent)"
                : "border-(--border) text-(--fg) hover:border-(--accent)"
            }`}
          >
            <ShuffleIcon size={15} aria-hidden />
            {autoCycle ? t.theme.shuffle_stop : t.theme.shuffle}
          </button>

          {/* Dark group */}
          <div className="mb-3">
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold tracking-widest text-(--muted) uppercase">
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
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold tracking-widest text-(--muted) uppercase">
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
