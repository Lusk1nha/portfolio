import { useMemo } from "react"
import { ClipboardTextIcon, CopyIcon } from "@phosphor-icons/react"
import type { Redaction } from "@/domain/redaction/redaction"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/presentation/components/ui/shadcn/dialog"
import { Textarea } from "@/presentation/components/ui/shadcn/textarea"
import { toolButton } from "@/presentation/tool/buttons"
import { fill, type Dictionary } from "../i18n"

interface RestoreDialogProps {
  t: Dictionary
  redaction: Redaction
  reply: string
  onReply: (reply: string) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  toast: (text: string) => void
}

/** The answer of the AI, with the real values back, without leaving here. */
export function RestoreDialog(props: RestoreDialogProps) {
  const { t, redaction, reply, onReply, open, onOpenChange, toast } = props
  const back = useMemo(() => redaction.restore(reply), [redaction, reply])

  async function paste() {
    try {
      onReply(await navigator.clipboard.readText())
    } catch {
      toast(t.toastNoPaste)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(back.text)
      toast(t.toastRestored)
    } catch {
      toast(t.toastNoCopy)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:w-[44rem]">
        <DialogTitle>{t.restoreTitle}</DialogTitle>
        <DialogDescription className="mt-1 text-[13px] text-muted">
          {t.restoreLead}
        </DialogDescription>
        <label htmlFor="reply" className="sr-only">
          {t.replyLabel}
        </label>
        <Textarea
          id="reply"
          value={reply}
          onChange={(e) => onReply(e.target.value)}
          placeholder={t.replyPlaceholder}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          data-gramm="false"
          className="mt-4 h-28 rounded-lg border border-border bg-bg p-3 text-base focus:border-accent"
        />
        {!reply && (
          <button
            type="button"
            onClick={() => void paste()}
            className={toolButton("secondary", "mt-2 w-full")}
          >
            <ClipboardTextIcon size={18} aria-hidden />
            {t.pasteReply}
          </button>
        )}
        {reply && (
          <>
            <p role="status" className="mt-3 text-xs text-muted">
              {fill(t.restored, { n: back.restored })}
              {back.unknown.length > 0 &&
                ` · ${fill(t.unknownMarkers, { list: back.unknown.join(" ") })}`}
            </p>
            <pre className="mt-2 max-h-[34dvh] overflow-auto rounded-lg border border-border bg-bg p-3 text-[13px] wrap-anywhere whitespace-pre-wrap">
              {back.parts.map((part, i) =>
                part.real ? (
                  <mark
                    key={i}
                    className="rounded-sm bg-success/20 text-success"
                  >
                    {part.text}
                  </mark>
                ) : (
                  part.text
                )
              )}
            </pre>
            <p className="mt-2 text-xs text-muted">{t.restoreWarning}</p>
          </>
        )}
        <div className="mt-4 flex gap-2">
          <DialogClose className={toolButton("ghost", "flex-1")}>
            {t.close}
          </DialogClose>
          <button
            type="button"
            disabled={!back.restored}
            onClick={() => void copy()}
            className={toolButton("default", "flex-1 disabled:opacity-40")}
          >
            <CopyIcon size={18} />
            {t.copyRestored}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
