import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Its focus is drawn by whoever frames it, so there is one border, not two. */
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "block w-full resize-none bg-transparent text-fg outline-none! placeholder:text-muted disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}
