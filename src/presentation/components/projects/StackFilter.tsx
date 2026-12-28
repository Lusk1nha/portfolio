import { Link } from "react-router-dom"
import { stackSlug } from "@/domain/projects/filter"
import { useLanguage } from "@/presentation/contexts/useLanguage"

/** The same `?stack=` the terminal writes, as a command line and its flags. */
export function StackFilter({
  stacks,
  active,
}: {
  stacks: readonly string[]
  active: string | null
}) {
  const { t } = useLanguage()
  const options = [
    { label: t.projects.filter_all, query: null },
    ...stacks.map((name) => ({ label: name, query: stackSlug(name) })),
  ]

  return (
    <nav aria-label={t.projects.filter_label} className="mb-8">
      <p aria-hidden className="mb-3 text-[13px] text-(--muted)">
        $ ps aux{active && ` | grep ${active}`}
      </p>
      <ul className="flex flex-wrap gap-2">
        {options.map(({ label, query }) => (
          <li key={label}>
            <Link
              to={query ? `?stack=${query}` : "."}
              replace
              preventScrollReset
              aria-current={query === active ? "true" : undefined}
              className="selectable flex h-11 items-center rounded-sm border border-(--border) px-3 text-[13px] text-(--muted)"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
