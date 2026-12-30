import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface DockProps {
  /** One line about what comes next. */
  hint: string
  done?: boolean
  children: ReactNode
}

/** The actions of a screen, always in the same place: under the thumb. */
export function Dock({ hint, done, children }: DockProps) {
  return (
    <div
      data-dock
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-bg/95 px-3 pt-2 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-md lg:static lg:flex lg:flex-row-reverse lg:items-center lg:justify-between lg:rounded-2xl lg:border lg:bg-surface lg:p-3"
    >
      <p
        key={hint}
        aria-live="polite"
        className={cn(
          "rise mb-2 text-center text-[11px] leading-snug lg:mb-0 lg:text-xs",
          "max-lg:[@media(max-height:700px)]:sr-only",
          done ? "font-bold text-success" : "text-muted"
        )}
      >
        {hint}
      </p>
      <div className="flex gap-2">{children}</div>
    </div>
  )
}
