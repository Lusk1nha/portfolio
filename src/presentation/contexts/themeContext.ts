import { createContext } from "react"
import type { Theme } from "@/domain/entities/Theme"
import type { ThemeName } from "@/domain/value-objects/ThemeName"

export interface ThemeContextValue {
  theme: ThemeName
  themeData: Theme
  themes: readonly Theme[]
  setTheme: (name: ThemeName) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
