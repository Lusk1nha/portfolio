import { useEffect, useState } from "react"

const SHOWN = 2200

/** Copies, and says so for a moment: the button itself confirms it. */
export function useCopied(onRefused: () => void) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), SHOWN)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      onRefused()
    }
  }

  return { copied, copy }
}
