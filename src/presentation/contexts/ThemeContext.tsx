import { createStore } from "./createStore"
import { ThemeContext, type ThemeContextValue } from "./themeContext"
import type { ThemeName } from "@/domain/value-objects/ThemeName"
import { DEFAULT_THEME, THEME_NAMES } from "@/domain/value-objects/ThemeName"
import { THEMES } from "@/infrastructure/data/themes.data"

const STORAGE_KEY = "portfolio:theme"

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

  function setTheme(name: ThemeName) {
    applyTheme(name)

    // Only a deliberate pick goes into the URL, so it can be shared.
    const url = new URL(window.location.href)
    url.searchParams.set("theme", name)
    window.history.replaceState(window.history.state, "", url)
  }

  const value: ThemeContextValue = {
    theme,
    themeData: THEMES[theme],
    themes: THEME_NAMES.map((n) => THEMES[n]),
    setTheme,
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
