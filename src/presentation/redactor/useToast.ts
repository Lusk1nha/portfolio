import { useCallback, useEffect, useRef, useState } from "react"

export interface Message {
  id: number
  text: string
  undo?: () => void
}

export function useToast() {
  const [message, setMessage] = useState<Message | null>(null)
  const timer = useRef(0)
  const toast = useCallback((text: string, undo?: () => void) => {
    clearTimeout(timer.current)
    setMessage({ id: Date.now(), text, undo })
    timer.current = window.setTimeout(
      () => setMessage(null),
      undo ? 7000 : 3500
    )
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  return { message, toast, dismiss: () => setMessage(null) }
}
