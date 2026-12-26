const PALETTE = [
  "var(--accent)",
  "var(--success)",
  "var(--warning)",
  "var(--destructive)",
]

interface ProjectLanguageBarProps {
  title: string
  data: { language: string; count: number }[]
}

/** Projects per main language as one split bar. */
export function ProjectLanguageBar({ title, data }: ProjectLanguageBarProps) {
  return (
    <figure>
      <figcaption className="mb-3 text-[13px] text-(--muted)">
        {title}
      </figcaption>
      <div aria-hidden className="flex h-2 gap-1">
        {data.map(({ language, count }, i) => (
          <span
            key={language}
            className="rounded-full"
            style={{ flexGrow: count, background: PALETTE[i % PALETTE.length] }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[14px]">
        {data.map(({ language, count }, i) => (
          <li key={language} className="flex items-center gap-2 text-(--fg)">
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{ background: PALETTE[i % PALETTE.length] }}
            />
            {language}
            <span className="text-(--muted)">{count}</span>
          </li>
        ))}
      </ul>
    </figure>
  )
}
