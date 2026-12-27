import type { ReactNode } from "react"

/** The frame shared by everything that looks like a terminal. */
export function TerminalWindow({
  title,
  className = "",
  children,
}: {
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={`overflow-hidden rounded-md border border-(--border) bg-(--surface) font-mono ${className}`}
    >
      <div className="flex shrink-0 items-center gap-1.5 border-b border-(--border) bg-(--surface-2) px-3 py-2">
        <span aria-hidden className="size-2.5 rounded-full bg-(--muted)/40" />
        <span aria-hidden className="size-2.5 rounded-full bg-(--muted)/40" />
        <span aria-hidden className="size-2.5 rounded-full bg-(--muted)/40" />
        <span className="ml-2 text-[13px] text-(--muted)">{title}</span>
      </div>
      {children}
    </div>
  )
}
