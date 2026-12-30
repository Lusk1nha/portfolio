import { type RefObject, useEffect, useState } from "react"

/** A stretch worth hiding: a word or a name, not a paragraph or a marker. */
const usable = (text: string) =>
  text.length > 2 && text.length <= 80 && !/[\n,[\]]/.test(text)

/** What the visitor has selected inside `area`, if it can become a term. */
export function useSelectedTerm(area: RefObject<HTMLElement | null>) {
  const [term, setTerm] = useState("")
  useEffect(() => {
    const read = () => {
      const selection = document.getSelection()
      const inside =
        selection?.anchorNode && area.current?.contains(selection.anchorNode)
      const text = inside ? selection.toString().trim() : ""
      setTerm(usable(text) ? text : "")
    }
    document.addEventListener("selectionchange", read)
    return () => document.removeEventListener("selectionchange", read)
  }, [area])
  return term
}
