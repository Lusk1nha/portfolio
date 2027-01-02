import { useEffect, useState } from "react"
import { CheckIcon, CopyIcon } from "@phosphor-icons/react"
import { SITE } from "@/infrastructure/data/site.data"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { TerminalWindow } from "./TerminalWindow"

const FEEDBACK_MS = 2000
/** Too narrow a screen breaks the address before the @, never inside a word. */
const [user, host] = SITE.email.split("@")

/** The address as the answer to `ssh`, copied in one click. */
export function CopyEmail() {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), FEEDBACK_MS)
    return () => window.clearTimeout(id)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
    } catch {
      // No clipboard access: the address is on screen to be selected.
    }
  }

  const Icon = copied ? CheckIcon : CopyIcon

  return (
    <TerminalWindow title="ssh">
      <div className="p-4">
        <p aria-hidden className="text-[13px] text-(--muted)">
          $ ssh lucas@lucaspedro.dev
        </p>
        <button
          type="button"
          onClick={copy}
          data-selected={copied}
          className="selectable mt-2 flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-sm border border-(--border) px-3 text-left"
        >
          <span className="text-[13px] font-semibold text-(--fg) sm:text-[15px]">
            {user}
            <wbr />@{host}
          </span>
          <span className="flex shrink-0 items-center gap-2 text-[13px] text-(--muted)">
            <Icon size={15} aria-hidden />
            <span aria-live="polite">
              {copied ? t.contact.copied : t.contact.copy}
            </span>
          </span>
        </button>
      </div>
    </TerminalWindow>
  )
}
