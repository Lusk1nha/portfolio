import type { Message } from "../useToast"

export function Toast({
  message,
  undoLabel,
  dismiss,
}: {
  message: Message | null
  undoLabel: string
  dismiss: () => void
}) {
  // The region stays in the page: one that appears already full is not read.
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 top-17 z-[60] flex justify-center text-center"
    >
      {message && (
        <div
          key={message.id}
          className="rise pointer-events-auto flex items-center gap-3 rounded-lg bg-fg px-4 py-2.5 text-xs font-semibold text-bg shadow-2xl"
        >
          {message.text}
          {message.undo && (
            <button
              type="button"
              className="min-h-11 cursor-pointer rounded-md bg-accent px-3 font-bold text-accent-fg"
              onClick={() => {
                dismiss()
                message.undo?.()
              }}
            >
              {undoLabel}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
