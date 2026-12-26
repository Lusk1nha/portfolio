import type { CSSProperties } from "react"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { localText } from "@/domain/value-objects/LocalText"
import type { ArchitectureLayer } from "@/domain/entities/Project"

interface ArchitectureDiagramProps {
  layers: readonly ArchitectureLayer[]
  compact?: boolean
}

/** Layers of a system from top to bottom, with a signal running through. */
export function ArchitectureDiagram({
  layers,
  compact = false,
}: ArchitectureDiagramProps) {
  const { language } = useLanguage()

  return (
    <ol className="w-full">
      {layers.map(({ label, parts }, i) => (
        <li key={label.en}>
          {i > 0 && (
            <span
              aria-hidden
              className={`signal ${compact ? "h-5" : "h-8"}`}
              style={{ "--i": i } as CSSProperties}
            />
          )}
          <div
            className={`rounded-md border border-(--border) bg-(--surface) ${compact ? "p-2.5" : "p-3 sm:p-4"}`}
          >
            <span
              className={`block text-(--muted) ${compact ? "mb-1.5 text-[12px]" : "mb-2.5 text-[13px]"}`}
            >
              {localText(label, language)}
            </span>
            <span className="flex flex-wrap gap-2">
              {parts.map((part) => (
                <span
                  key={part}
                  className={`flex-auto rounded-sm bg-(--accent)/10 text-center font-medium text-(--fg) ${
                    compact
                      ? "px-2 py-1 text-[12px]"
                      : "px-3 py-2.5 text-[14px]"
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
