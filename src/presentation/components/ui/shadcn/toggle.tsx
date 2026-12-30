import type { ComponentProps } from "react"
import { Toggle as TogglePrimitive } from "radix-ui"
import { cn } from "@/lib/utils"

/** A chip that is on or off. */
export function Toggle({
  className,
  ...props
}: ComponentProps<typeof TogglePrimitive.Root>) {
  return (
    <TogglePrimitive.Root
      className={cn(
        "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface-2 px-3.5 text-xs font-medium text-fg transition-[transform,border-color,background-color] hover:border-accent active:scale-95 data-[state=off]:border-dashed data-[state=off]:bg-transparent data-[state=off]:text-muted data-[state=off]:line-through",
        className
      )}
      {...props}
    />
  )
}
