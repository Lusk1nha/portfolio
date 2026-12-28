import type { Project } from "@/domain/entities/Project"
import { ArchitectureDiagram } from "@/presentation/components/ui/ArchitectureDiagram/ArchitectureDiagram"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { DEMOS } from "./demoRegistry"

export function ProjectPreview({ project }: { project: Project }) {
  const { t } = useLanguage()
  const Demo = DEMOS[project.slug]

  if (!Demo) {
    return <ArchitectureDiagram layers={project.architecture} compact />
  }

  return (
    <div>
      <p className="mb-3 inline-block rounded-sm border border-(--border) px-2 py-0.5 text-[13px] text-(--muted)">
        {t.projects.preview.demo}
      </p>
      <Demo />
    </div>
  )
}
