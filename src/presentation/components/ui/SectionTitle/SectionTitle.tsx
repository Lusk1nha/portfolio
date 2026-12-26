interface SectionTitleProps {
  title: string
  subtitle?: string
  /** "h1" when the section is the whole page, "h2" inside the home page. */
  as?: "h1" | "h2"
  /** Lets the parent section point at the heading with aria-labelledby. */
  id?: string
  className?: string
}

export function SectionTitle({
  title,
  subtitle,
  as: Heading = "h2",
  id,
  className = "",
}: SectionTitleProps) {
  return (
    <div className={`mb-10 ${className}`}>
      {subtitle && (
        <p className="mb-1 text-[13px] text-(--muted)">{subtitle}</p>
      )}
      <Heading
        id={id}
        className="text-2xl font-bold tracking-tight text-(--fg) sm:text-3xl"
      >
        <span aria-hidden className="text-(--accent)">
          #
        </span>{" "}
        {title}
      </Heading>
      <div
        className="mt-3 h-px w-16"
        style={{
          background: "linear-gradient(to right, var(--accent), transparent)",
        }}
      />
    </div>
  )
}
