import { useEffect, useState } from "react"

interface Drop {
  onFile: (file: File) => void
  onText?: (text: string) => void
}

/** Takes what is dropped anywhere on the page; says while it is over it. */
export function useDrop({ onFile, onText }: Drop) {
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    let depth = 0
    const enter = (e: DragEvent) => {
      e.preventDefault()
      depth++
      setDragging(true)
    }
    const leave = () => {
      if (--depth <= 0) setDragging(false)
    }
    const over = (e: DragEvent) => e.preventDefault()
    const drop = (e: DragEvent) => {
      e.preventDefault()
      depth = 0
      setDragging(false)
      const file = e.dataTransfer?.files[0]
      const text = e.dataTransfer?.getData("text")
      if (file) onFile(file)
      else if (text) onText?.(text)
    }
    const events = { dragenter: enter, dragleave: leave, dragover: over, drop }
    for (const [name, handler] of Object.entries(events)) {
      window.addEventListener(name, handler as EventListener)
    }
    return () => {
      for (const [name, handler] of Object.entries(events)) {
        window.removeEventListener(name, handler as EventListener)
      }
    }
  }, [onFile, onText])

  return dragging
}
