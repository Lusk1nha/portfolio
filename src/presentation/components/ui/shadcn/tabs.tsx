import type { ComponentProps } from "react"
import { Tabs as TabsPrimitive } from "radix-ui"
import { cn } from "@/lib/utils"

export const Tabs = TabsPrimitive.Root

export function TabsList({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn(
        "grid grid-flow-col gap-1 rounded-xl border border-border bg-surface p-1",
        className
      )}
      {...props}
    />
  )
}

export function TabsTrigger({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "min-h-11 cursor-pointer rounded-lg px-3 text-[13px] font-semibold text-muted transition-colors data-[state=active]:bg-surface-2 data-[state=active]:text-fg",
        className
      )}
      {...props}
    />
  )
}

export function TabsContent(
  props: ComponentProps<typeof TabsPrimitive.Content>
) {
  return <TabsPrimitive.Content {...props} />
}
