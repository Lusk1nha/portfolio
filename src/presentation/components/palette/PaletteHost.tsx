import { lazy, Suspense, useEffect } from "react"
import { paletteStore } from "./paletteStore"

/** The palette and its library are only downloaded when first opened. */
const CommandPalette = lazy(() => import("./CommandPalette"))

export function PaletteHost() {
  const open = paletteStore.use()

  useEffect(() => {
    function toggle(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k") return
      if (!event.metaKey && !event.ctrlKey) return
      event.preventDefault()
      paletteStore.set(!paletteStore.get())
    }
    window.addEventListener("keydown", toggle)
    return () => window.removeEventListener("keydown", toggle)
  }, [])

  if (!open) return null
  return (
    <Suspense>
      <CommandPalette />
    </Suspense>
  )
}
