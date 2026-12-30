import { useEffect } from "react"
import { createStore } from "./createStore"
import { ThemeContext, type ThemeContextValue } from "./themeContext"
import type { ThemeName } from "@/domain/value-objects/ThemeName"
import { DEFAULT_THEME } from "@/domain/value-objects/ThemeName"
import { localPreferenceStorage as storage } from "@/infrastructure/browser/localPreferenceStorage"
import { THEMES } from "@/infrastructure/data/themes.data"

const STORAGE_KEY = "portfolio:theme"

const isTheme = (name: string | null): name is ThemeName =>
  THEMES.some((theme) => theme.name === name)

function resolveStoredTheme(): ThemeName {
  const fromUrl = new URLSearchParams(window.location.search).get("theme")
  if (isTheme(fromUrl)) {
    return fromUrl
  }
  const stored = storage.read(STORAGE_KEY)
  if (isTheme(stored)) {
    return stored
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
  storage.write(STORAGE_KEY, name)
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

  const themeData = THEMES.find((t) => t.name === theme)!

  // The phone's browser bar takes the colour of the page, not always ours.
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", themeData.bg)
  }, [themeData.bg])

  const value: ThemeContextValue = {
    theme,
    themeData,
    themes: THEMES,
    setTheme,
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
