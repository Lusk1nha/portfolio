import type { ComponentProps } from "react"
import { Slider as SliderPrimitive } from "radix-ui"
import { cn } from "@/lib/utils"

/** One thumb. Its name goes to the thumb, which is what takes focus. */
export function Slider({
  className,
  "aria-label": label,
  ...props
}: ComponentProps<typeof SliderPrimitive.Root>) {
  return (
    <SliderPrimitive.Root
      className={cn(
        "relative flex h-11 w-full cursor-ew-resize touch-none items-center select-none",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1 grow rounded-full bg-border">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-accent" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={label}
        className="block size-7 rounded-full border-4 border-bg bg-accent shadow-[0_0_0_1px_var(--accent),0_0_16px_var(--accent)] transition-transform active:scale-110"
      />
    </SliderPrimitive.Root>
  )
}
