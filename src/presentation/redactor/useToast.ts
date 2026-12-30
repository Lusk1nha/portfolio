import { useCallback, useEffect, useState } from "react"

export interface Message {
  id: number
  text: string
  undo?: () => void
  /** How long it stays, unless the visitor is on it. */
  lasts: number
}

export function useToast() {
  const [message, setMessage] = useState<Message | null>(null)
  const [held, setHeld] = useState(false)
  const toast = useCallback((text: string, undo?: () => void) => {
    setHeld(false)
    setMessage({ id: Date.now(), text, undo, lasts: undo ? 7000 : 3500 })
  }, [])
  const dismiss = useCallback(() => setMessage(null), [])

  // A pointer or the focus on it stops the clock; leaving starts it again.
  useEffect(() => {
    if (!message || held) return
    const timer = setTimeout(dismiss, message.lasts)
    return () => clearTimeout(timer)
  }, [message, held, dismiss])

  return { message, held, hold: setHeld, toast, dismiss }
}
