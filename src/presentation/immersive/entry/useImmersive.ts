import { useCallback } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { loadImmersive } from "./immersivePack"

/**
 * The mode is an entry in the browser's history, so its Back button leaves it.
 * The entry carries the page load it belongs to: after a reload it is only the
 * page again, and nothing is downloaded that nobody asked for.
 */
export const useImmersiveOpen = () =>
  useLocation().state?.immersive === performance.timeOrigin

/** Resolves to whether it could be opened. */
export function useEnterImmersive(): () => Promise<boolean> {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const { search } = useLocation()

  return useCallback(async () => {
    try {
      await loadImmersive(language)
    } catch {
      return false
    }
    await navigate(
      { search },
      {
        state: { immersive: performance.timeOrigin },
        preventScrollReset: true,
      }
    )
    return true
  }, [navigate, language, search])
}
