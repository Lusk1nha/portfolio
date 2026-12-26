import { type HTMLAttributes } from "react"

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  accentTop?: boolean
  hover?: boolean
}

export function Card({
  accentTop = false,
  hover = false,
  children,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-sm border border-(--border) bg-(--surface) ${
        hover ? "lift" : ""
      } ${className}`}
      {...props}
    >
      {accentTop && (
        <div className="h-0.5 w-full" style={{ background: "var(--accent)" }} />
      )}
      {children}
    </div>
  )
}
