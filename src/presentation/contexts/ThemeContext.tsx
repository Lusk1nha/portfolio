import { createContext, useContext, useEffect, useState } from "react"
import { createStore } from "./createStore"
import type { ThemeName } from "@/domain/value-objects/ThemeName"
import { DEFAULT_THEME, THEME_NAMES } from "@/domain/value-objects/ThemeName"
import { THEMES } from "@/infrastructure/data/themes.data"
import type { Theme } from "@/domain/entities/Theme"

const STORAGE_KEY = "portfolio:theme"
const AUTO_CYCLE_INTERVAL_MS = 8000

interface ThemeContextValue {
  theme: ThemeName
  themeData: Theme
  themes: Theme[]
  setTheme: (name: ThemeName) => void
  autoCycle: boolean
  toggleAutoCycle: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function resolveStoredTheme(): ThemeName {
  const fromUrl = new URLSearchParams(window.location.search).get("theme")
  if (fromUrl && THEME_NAMES.includes(fromUrl as ThemeName)) {
    return fromUrl as ThemeName
  }
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored && THEME_NAMES.includes(stored as ThemeName)) {
    return stored as ThemeName
  }
  return DEFAULT_THEME
}

const themeStore = createStore(resolveStoredTheme, DEFAULT_THEME)

/**
 * The inline script in index.html applies the stored theme before first paint;
 * this handles every later change.
 */
function applyTheme(name: ThemeName) {
  document.documentElement.setAttribute("data-theme", name)
  localStorage.setItem(STORAGE_KEY, name)
  themeStore.set(name)
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = themeStore.use()
  const [autoCycle, setAutoCycle] = useState(false)

  useEffect(() => {
    if (!autoCycle) return
    const id = setInterval(() => {
      const options = THEME_NAMES.filter((n) => n !== themeStore.get())
      applyTheme(options[Math.floor(Math.random() * options.length)])
    }, AUTO_CYCLE_INTERVAL_MS)
    return () => clearInterval(id)
  }, [autoCycle])

  function setTheme(name: ThemeName) {
    applyTheme(name)

    // Only a deliberate pick goes into the URL, so it can be shared.
    const url = new URL(window.location.href)
    url.searchParams.set("theme", name)
    window.history.replaceState(window.history.state, "", url)
  }

  function toggleAutoCycle() {
    setAutoCycle((v) => !v)
  }

  const value: ThemeContextValue = {
    theme,
    themeData: THEMES[theme],
    themes: THEME_NAMES.map((n) => THEMES[n]),
    setTheme,
    autoCycle,
    toggleAutoCycle,
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider")
  return ctx
}
