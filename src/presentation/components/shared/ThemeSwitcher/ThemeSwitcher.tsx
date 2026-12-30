import { useState, useRef, useEffect } from "react"
import { CaretDownIcon, MoonIcon, SunIcon } from "@phosphor-icons/react"
import { useTheme } from "@/presentation/contexts/useTheme"
import type { Theme } from "@/domain/entities/Theme"
import { ThemeGallery } from "./ThemeGallery"
import { ThemeSheet } from "./ThemeSheet"
import { usePhone } from "./usePhone"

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

/** The words come from whoever places it: each document has its own. */
export interface ThemeLabels {
  toggle: string
  all: string
  less: string
  dark: string
  light: string
  close: string
}

export function ThemeSwitcher({ labels }: { labels: ThemeLabels }) {
  const { theme, themeData, themes, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const trigger = useRef<HTMLButtonElement>(null)
  // A theme from the long list opens it again, so the choice is in sight.
  const [all, setAll] = useState(false)

  function toggle() {
    if (!open) setAll(!themeData.signature)
    setOpen(!open)
  }

  const phone = usePhone()
  const sheet = useRef<HTMLDialogElement>(null)

  function close() {
    // While the sheet is modal, nothing behind it can take the focus.
    sheet.current?.close()
    setOpen(false)
    trigger.current?.focus()
  }

  function pick(name: string) {
    setTheme(name)
    close()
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

  const list = (
    <>
      {all ? (
        <ThemeGallery
          themes={themes}
          active={themeData}
          labels={labels}
          pick={pick}
        />
      ) : (
        <ul>
          {themes
            .filter((option) => option.signature)
            .map((option) => (
              <ThemeOption
                key={option.name}
                theme={option}
                active={theme === option.name}
                onClick={() => pick(option.name)}
              />
            ))}
        </ul>
      )}
      <button
        type="button"
        aria-expanded={all}
        onClick={() => setAll((shown) => !shown)}
        className="mt-1 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border-t border-(--border) text-[13px] text-(--accent)"
      >
        {all ? labels.less : `${labels.all} (${themes.length})`}
        <CaretDownIcon
          size={13}
          aria-hidden
          className={all ? "rotate-180" : undefined}
        />
      </button>
    </>
  )

  const ModeIcon = themeData.mode === "dark" ? MoonIcon : SunIcon

  return (
    <div ref={ref} className="relative">
      <button
        ref={trigger}
        onClick={toggle}
        className="flex h-full min-w-11 items-center justify-center gap-2 px-3 text-[13px] text-(--muted) hover:text-(--fg)"
        aria-label={`${labels.toggle}: ${themeData.label}`}
        aria-expanded={open}
      >
        <ModeIcon size={16} className="shrink-0 text-(--accent)" />
        <span className="hidden max-w-28 truncate xl:inline">
          {themeData.label}
        </span>
      </button>

      {open &&
        (phone ? (
          <ThemeSheet
            ref={sheet}
            title={labels.toggle}
            closeLabel={labels.close}
            close={close}
          >
            {list}
          </ThemeSheet>
        ) : (
          <div
            className={`rise absolute top-full right-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain rounded-lg border border-(--border) bg-(--surface-2) p-1.5 shadow-2xl ${
              all ? "w-88" : "w-60"
            }`}
          >
            {list}
          </div>
        ))}
    </div>
  )
}
