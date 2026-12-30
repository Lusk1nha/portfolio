import { useEffect, useRef, type ReactNode } from "react"
import { XIcon } from "@phosphor-icons/react"

interface SheetProps {
  title: string
  closeLabel: string
  close: () => void
  children: ReactNode
}

/**
 * What a menu becomes on a phone: it comes up from the bottom, within reach
 * of the thumb. Closing it hands the focus back to whoever opened it.
 */
export function Sheet({ title, closeLabel, close, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current!
    const root = document.documentElement
    dialog.showModal()
    // The page behind stays where it was.
    root.style.overflow = "hidden"
    return () => {
      root.style.overflow = ""
      dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      // The event comes late: by then it may have been opened again.
      onClose={(event) => !event.currentTarget.open && close()}
      // Only the backdrop is the dialog itself: the rest is covered.
      onClick={(event) => event.target === event.currentTarget && close()}
      className="rise fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none flex-col rounded-t-2xl border-t border-(--border) bg-(--surface-2) p-0 text-(--fg) shadow-2xl backdrop:bg-black/60 open:flex"
    >
      <div className="flex items-center justify-between border-b border-(--border) py-1 pr-1 pl-4">
        <p className="text-[13px] font-bold">{title}</p>
        <button
          type="button"
          onClick={close}
          aria-label={closeLabel}
          className="grid size-11 cursor-pointer place-items-center text-(--muted)"
        >
          <XIcon size={16} aria-hidden />
        </button>
      </div>
      <div className="overflow-y-auto overscroll-contain px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {children}
      </div>
    </dialog>
  )
}
