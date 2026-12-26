import { useEffect, useState } from "react"

/**
 * Id of the home section crossing the middle of the viewport, or null when
 * none does. Sections opt in with `data-nav-section`.
 */
export function useActiveSection(enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) setActive(target.id)
          else setActive((id) => (id === target.id ? null : id))
        }
      },
      // Collapses the viewport to a line just above its centre.
      { rootMargin: "-40% 0px -60% 0px" }
    )
    document
      .querySelectorAll("[data-nav-section]")
      .forEach((section) => observer.observe(section))

    return () => {
      observer.disconnect()
      setActive(null)
    }
  }, [enabled])

  return active
}
