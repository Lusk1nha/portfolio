import { useState } from "react"
import { CheckIcon, MoonIcon, SunIcon } from "@phosphor-icons/react"
import type { Theme } from "@/domain/entities/Theme"

const MODES = [
  ["dark", MoonIcon],
  ["light", SunIcon],
] as const

interface ThemeGalleryProps {
  themes: readonly Theme[]
  active: Theme
  labels: { dark: string; light: string }
  pick: (name: string) => void
}

/** Every theme as a small window painted in its own colours. */
export function ThemeGallery(props: ThemeGalleryProps) {
  const { themes, active, labels, pick } = props
  const [mode, setMode] = useState(active.mode)

  return (
    <>
      <div className="sticky -top-1.5 z-10 grid grid-cols-2 gap-1 bg-(--surface-2) py-1.5">
        {MODES.map(([value, Icon]) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md text-[13px] text-(--muted) hover:text-(--fg) aria-pressed:bg-(--accent) aria-pressed:font-bold aria-pressed:text-(--accent-fg)"
          >
            <Icon size={14} aria-hidden />
            {labels[value]}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-3 gap-1">
        {themes
          .filter((theme) => theme.mode === mode)
          .map((theme) => (
            <li key={theme.name}>
              <button
                type="button"
                onClick={() => pick(theme.name)}
                aria-current={theme.name === active.name ? "true" : undefined}
                className="group flex w-full cursor-pointer flex-col gap-1.5 rounded-md p-1 text-center text-[11px] text-(--muted) hover:text-(--fg) aria-current:text-(--fg)"
              >
                <span
                  aria-hidden
                  className="relative flex h-11 gap-1.5 overflow-hidden rounded-md border border-(--border) p-1.5 transition-transform group-hover:-translate-y-0.5 group-active:scale-95 group-aria-current:border-(--accent) group-aria-current:ring-1 group-aria-current:ring-(--accent)"
                  style={{ background: theme.bg, color: theme.accent }}
                >
                  <span className="flex flex-1 flex-col justify-center gap-1">
                    <span className="h-1 w-3/4 rounded-full bg-current" />
                    <span
                      className="h-1 w-full rounded-full opacity-70"
                      style={{ background: theme.fg }}
                    />
                    <span
                      className="h-1 w-1/2 rounded-full opacity-40"
                      style={{ background: theme.fg }}
                    />
                  </span>
                  <span
                    className="flex w-1/3 items-end justify-center rounded-sm pb-1"
                    style={{ background: theme.surface }}
                  >
                    <span className="size-2 rounded-full bg-current" />
                  </span>
                  {theme.name === active.name && (
                    <CheckIcon
                      size={12}
                      weight="bold"
                      className="absolute top-1 right-1"
                    />
                  )}
                </span>
                <span className="truncate">{theme.label}</span>
              </button>
            </li>
          ))}
      </ul>
    </>
  )
}
