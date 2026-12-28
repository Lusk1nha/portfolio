import { useEffect, useRef } from "react"
import { useLocation } from "react-router-dom"

/**
 * After a client-side navigation, moves focus to the new page, as a full load
 * would. The first render is left alone.
 */
export function RouteFocus() {
  const { pathname } = useLocation()
  const previous = useRef(pathname)

  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    document.getElementById("main")?.focus({ preventScroll: true })
  }, [pathname])

  return null
}
