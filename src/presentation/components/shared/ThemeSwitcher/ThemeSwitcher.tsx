import { useState, useRef, useEffect } from "react"
import { SunIcon, MoonIcon } from "@phosphor-icons/react"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useTheme } from "@/presentation/contexts/useTheme"
import type { Theme } from "@/domain/entities/Theme"

function ThemeOption({
  theme,
  active,
  onClick,
}: {
  theme: Theme
  active: boolean
  onClick: () => void
}) {
  const Mode = theme.mode === "dark" ? MoonIcon : SunIcon
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? "true" : undefined}
        className="selectable flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-[13px] text-(--fg)"
      >
        {/* The colours of that theme, not of the current one. */}
        <span
          aria-hidden
          className="flex size-5 shrink-0 items-center justify-center rounded-sm border border-(--border)"
          style={{ background: theme.bg }}
        >
          <span
            className="size-2 rounded-full"
            style={{ background: theme.accent }}
          />
        </span>
        <span className="flex-1">{theme.label}</span>
        <Mode size={13} aria-hidden />
      </button>
    </li>
  )
}

export function ThemeSwitcher() {
  const { theme, themeData, themes, setTheme } = useTheme()
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const trigger = useRef<HTMLButtonElement>(null)

  function pick(name: string) {
    setTheme(name)
    setOpen(false)
    trigger.current?.focus()
  }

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
        ref={trigger}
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
        <ul className="rise absolute top-full right-0 z-50 mt-2 w-60 rounded-sm border border-(--border) bg-(--surface-2) p-1 shadow-2xl">
          {themes
            .filter((t) => t.signature)
            .map((t) => (
              <ThemeOption
                key={t.name}
                theme={t}
                active={theme === t.name}
                onClick={() => pick(t.name)}
              />
            ))}
        </ul>
      )}
    </div>
  )
}
