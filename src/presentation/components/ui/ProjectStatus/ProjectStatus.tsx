import { useLanguage } from "@/presentation/contexts/LanguageContext"
import type { ProjectStatus as Status } from "@/domain/entities/Project"

const DOT: Record<Status, string> = {
  active: "bg-(--success)",
  delivered: "bg-(--muted)",
  released: "bg-(--accent)",
  wip: "border border-(--muted)",
}

export function ProjectStatus({ status }: { status: Status }) {
  const { t } = useLanguage()
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className={`size-2 rounded-full ${DOT[status]}`} />
      {t.projects.status[status]}
    </span>
  )
}
