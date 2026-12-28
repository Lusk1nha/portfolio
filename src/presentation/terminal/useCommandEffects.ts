import { useCallback, useEffect, useRef } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import {
  type CommandEffect,
  error,
  type OutputLine,
} from "@/domain/terminal/command"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useTheme } from "@/presentation/contexts/useTheme"
import { useEnterImmersive } from "@/presentation/immersive/entry/useImmersive"

/** Long enough to read where the command is taking you. */
const NAVIGATION_DELAY = 400

interface Screen {
  print: (lines: readonly OutputLine[]) => void
  clear: () => void
}

/**
 * Carries out what a command asked for. On the home page a destination is a
 * section to scroll to; elsewhere, or with a filter, it is another page.
 */
export function useCommandEffects({ print, clear }: Screen) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { setTheme } = useTheme()
  const { t } = useLanguage()
  const enterImmersive = useEnterImmersive()
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return useCallback(
    (effects: readonly CommandEffect[]) => {
      for (const effect of effects) {
        switch (effect.type) {
          case "print":
            print(effect.lines)
            break
          case "clear":
            clear()
            break
          case "theme":
            setTheme(effect.name)
            break
          case "immersive":
            void enterImmersive().then((opened) => {
              if (!opened) print([error(t.common.error)])
            })
            break
          case "goto": {
            const { page, query } = effect
            const onHome = pathname === "/" && !query
            const section = onHome && document.getElementById(page)
            const path = page === "home" ? "/" : `/${page}`
            const target = section
              ? `/#${page}`
              : query
                ? `${path}?stack=${query}`
                : path
            timer.current = window.setTimeout(
              () => navigate(target),
              NAVIGATION_DELAY
            )
          }
        }
      }
    },
    [print, clear, setTheme, pathname, navigate, enterImmersive, t]
  )
}
