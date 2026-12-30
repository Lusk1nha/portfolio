import type { ThemeMode, ThemeName } from "../value-objects/ThemeName"

export interface Theme {
  readonly name: ThemeName
  readonly label: string
  readonly mode: ThemeMode
  /** Offered in the switcher; the rest sit behind `theme --all`. */
  readonly signature: boolean
  readonly accent: string
  readonly bg: string
  readonly surface: string
  readonly fg: string
}
