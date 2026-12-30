import {
  ArrowCounterClockwiseIcon,
  CheckIcon,
  XIcon,
} from "@phosphor-icons/react"
import type { Message } from "../useToast"

interface ToastProps {
  message: Message | null
  held: boolean
  hold: (held: boolean) => void
  undoLabel: string
  closeLabel: string
  dismiss: () => void
}

/** A line of the terminal, with the time it has left running under it. */
export function Toast(props: ToastProps) {
  const { message, held, hold, undoLabel, closeLabel, dismiss } = props
  // The region stays in the page: one that appears already full is not read.
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 top-17 z-[60] flex justify-center"
    >
      {message && (
        <div
          key={message.id}
          onPointerEnter={() => hold(true)}
          onPointerLeave={() => hold(false)}
          onFocus={() => hold(true)}
          onBlur={() => hold(false)}
          className="toast pointer-events-auto relative flex w-full max-w-md items-center gap-3 overflow-hidden rounded-xl border border-border bg-surface/95 py-1.5 pr-1.5 pl-3 text-[13px] text-fg shadow-[0_18px_50px_-18px_#000,0_0_32px_-14px_var(--accent)] backdrop-blur-md sm:w-auto sm:min-w-80"
        >
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"
          >
            {message.undo ? (
              <ArrowCounterClockwiseIcon size={16} weight="bold" />
            ) : (
              <CheckIcon size={16} weight="bold" />
            )}
          </span>
          <span className="min-w-0 flex-1 py-2 leading-snug">
            {message.text}
          </span>
          {message.undo && (
            <button
              type="button"
              className="min-h-11 shrink-0 cursor-pointer rounded-lg border border-accent px-3.5 font-bold text-accent transition-colors hover:bg-accent hover:text-accent-fg active:scale-95"
              onClick={() => {
                dismiss()
                message.undo?.()
              }}
            >
              {undoLabel}
            </button>
          )}
          <button
            type="button"
            aria-label={closeLabel}
            onClick={dismiss}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:text-fg"
          >
            <XIcon size={14} aria-hidden />
          </button>
          <span
            // Starts over with the clock when the visitor lets go.
            key={String(held)}
            aria-hidden
            className="toast-time absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent"
            style={{
              animationDuration: `${message.lasts}ms`,
              animationPlayState: held ? "paused" : "running",
            }}
          />
        </div>
      )}
    </div>
  )
}
