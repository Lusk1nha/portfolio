import { cn } from "@/lib/utils"
import {
  buttonClass,
  type ButtonVariant,
} from "@/presentation/components/ui/Button/buttonClass"

/** The site's button, taller for fingers and with a little give. */
export const toolButton = (variant: ButtonVariant, className?: string) =>
  cn(
    buttonClass({ variant, size: "lg" }),
    "rounded-lg whitespace-nowrap",
    variant === "default" &&
      "font-bold shadow-[0_8px_28px_-10px_var(--accent)] hover:-translate-y-px",
    className
  )
