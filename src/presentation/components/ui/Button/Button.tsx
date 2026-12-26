import { type ButtonHTMLAttributes } from "react"

type ButtonVariant = "default" | "outline" | "ghost" | "secondary"
type ButtonSize = "sm" | "md" | "lg"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const variantClasses: Record<ButtonVariant, string> = {
  default:
    "bg-(--accent) text-(--accent-fg) border border-(--accent) hover:opacity-85",
  outline:
    "bg-transparent text-(--accent) border border-(--accent) hover:bg-(--accent) hover:text-(--accent-fg)",
  ghost:
    "bg-transparent text-(--fg) border border-transparent hover:bg-(--surface) hover:border-(--border)",
  secondary:
    "bg-(--surface) text-(--fg) border border-(--border) hover:bg-(--surface-2)",
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-[13px]",
  md: "h-11 px-5 text-[14px]",
  lg: "h-12 px-6 text-[15px]",
}

interface ButtonStyle {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}

/** Class names for a button; also used to style links that look like one. */
export function buttonClass({
  variant = "default",
  size = "md",
  className = "",
}: ButtonStyle = {}) {
  return `inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm font-medium transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`
}

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return (
    <button className={buttonClass({ variant, size, className })} {...props} />
  )
}
