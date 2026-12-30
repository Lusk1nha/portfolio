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
      className="pointer-events-none fixed inset-x-3 bottom-24 z-50 flex justify-center lg:bottom-6"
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
              className="min-h-8 cursor-pointer rounded-md bg-accent px-3 font-bold text-accent-fg"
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
