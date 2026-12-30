import {
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent,
} from "react"
import { CaretDownIcon } from "@phosphor-icons/react"

/** Long enough to cross the gap, short enough to feel immediate. */
const OPEN_AFTER = 60
const CLOSE_AFTER = 180

/**
 * shadcn's hover card, made reachable: a mouse opens it by resting on the
 * item, a finger or a keyboard with the arrow beside the link. Written here
 * because the Radix one only answers to a pointer and weighs on every page.
 */
export function HoverMenu({
  label,
  trigger,
  children,
}: {
  /** Names the arrow button. */
  label: string
  trigger: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const timer = useRef<number>(undefined)
  const button = useRef<HTMLButtonElement>(null)
  /** Opened by resting the mouse: a press on the arrow then keeps it. */
  const hovered = useRef(false)

  const later = (next: boolean) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(
      () => {
        hovered.current = next
        setOpen(next)
      },
      next ? OPEN_AFTER : CLOSE_AFTER
    )
  }
  const set = (next: boolean) => {
    window.clearTimeout(timer.current)
    setOpen(next)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const hover = (event: PointerEvent, next: boolean) => {
    if (event.pointerType === "mouse") later(next)
  }

  return (
    <div
      className="relative flex items-center"
      onPointerEnter={(event) => hover(event, true)}
      onPointerLeave={(event) => hover(event, false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) set(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return
        set(false)
        button.current?.focus()
      }}
      // Whatever was chosen, the card has done its part.
      onClick={(event) => {
        if ((event.target as Element).closest("a")) set(false)
      }}
    >
      {trigger}
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          const keep = open && hovered.current
          hovered.current = false
          set(keep || !open)
        }}
        className="flex h-11 w-6 cursor-pointer items-center justify-center rounded-sm text-(--muted) hover:text-(--fg)"
      >
        <CaretDownIcon
          size={11}
          aria-hidden
          className={open ? "rotate-180" : undefined}
        />
      </button>
      {open && (
        <div
          id={id}
          className="menu-card absolute top-full left-1/2 z-50 w-80 rounded-md border border-(--border) bg-(--surface) p-1.5 shadow-2xl"
        >
          {children}
        </div>
      )}
    </div>
  )
}
