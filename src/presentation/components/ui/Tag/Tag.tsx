import { type HTMLAttributes } from "react"

interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "accent"
}

const variantClasses: Record<NonNullable<TagProps["variant"]>, string> = {
  default: "border-(--border) bg-(--surface) text-(--muted)",
  accent: "border-(--accent)/40 bg-(--accent)/8 text-(--accent)",
}

export function Tag({
  variant = "default",
  children,
  className = "",
  ...props
}: TagProps) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[13px] font-medium ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
