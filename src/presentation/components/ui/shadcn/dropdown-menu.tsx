import type { ComponentProps } from "react"
import { DropdownMenu as Menu } from "radix-ui"
import { cn } from "@/lib/utils"

export const DropdownMenu = Menu.Root
export const DropdownMenuTrigger = Menu.Trigger
export const DropdownMenuRadioGroup = Menu.RadioGroup

export function DropdownMenuContent({
  className,
  ...props
}: ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        align="end"
        sideOffset={8}
        className={cn(
          "rise z-50 min-w-44 rounded-sm border border-border bg-surface-2 p-1 shadow-2xl",
          className
        )}
        {...props}
      />
    </Menu.Portal>
  )
}

export function DropdownMenuRadioItem({
  className,
  ...props
}: ComponentProps<typeof Menu.RadioItem>) {
  return (
    <Menu.RadioItem
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-[13px] text-fg outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-fg data-[state=checked]:font-bold",
        className
      )}
      {...props}
    />
  )
}
