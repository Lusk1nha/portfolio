import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { localText } from "@/domain/value-objects/LocalText"
import type { ArchitectureLayer } from "@/domain/entities/Project"

interface ArchitectureDiagramProps {
  layers: readonly ArchitectureLayer[]
  compact?: boolean
}

/** Layered view of a system, top to bottom, drawn with plain list markup. */
export function ArchitectureDiagram({
  layers,
  compact = false,
}: ArchitectureDiagramProps) {
  const { language } = useLanguage()

  return (
    <ol className="w-full">
      {layers.map(({ label, parts }, i) => (
        <li key={label.en} className="group/layer">
          {i > 0 && (
            <span
              aria-hidden
              className={`mx-auto block w-px bg-linear-to-b from-(--accent) to-(--border) ${
                compact ? "h-2.5" : "h-5"
              }`}
            />
          )}
          <div
            className={`flex items-center gap-x-4 gap-y-2 rounded-sm border border-(--border) bg-(--surface) ${
              compact
                ? "px-3 py-2"
                : "flex-col items-start p-4 sm:flex-row sm:items-center"
            }`}
          >
            <span
              className={`shrink-0 text-(--muted) ${
                compact ? "w-20 text-[12px] sm:w-24" : "text-[13px] sm:w-32"
              }`}
            >
              {localText(label, language)}
            </span>
            <span className="flex flex-wrap gap-1.5">
              {parts.map((part) => (
                <span
                  key={part}
                  className={`rounded-sm border border-(--accent)/40 text-(--fg) ${
                    compact
                      ? "px-1.5 py-0.5 text-[12px]"
                      : "bg-(--accent)/8 px-2.5 py-1 text-[14px]"
                  }`}
                >
                  {part}
                </span>
              ))}
            </span>
          </div>
        </li>
      ))}
    </ol>
  )
}
