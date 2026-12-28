import type { CSSProperties } from "react"
import type { ArchitectureLayer } from "@/domain/entities/Project"

interface ArchitectureDiagramProps {
  layers: readonly ArchitectureLayer[]
  compact?: boolean
}

/**
 * Layers of a system from top to bottom. A packet runs down the connectors and
 * each layer lights up as it arrives; with motion off it is a plain diagram.
 */
export function ArchitectureDiagram({
  layers,
  compact = false,
}: ArchitectureDiagramProps) {
  return (
    <ol
      className="live w-full"
      style={{ "--layers": layers.length } as CSSProperties}
    >
      {layers.map(({ label, parts }, i) => (
        <li key={label} style={{ "--i": i } as CSSProperties}>
          {i > 0 && (
            <span aria-hidden className={`signal ${compact ? "h-5" : "h-8"}`} />
          )}
          <div
            className={`node rounded-md border border-(--border) bg-(--surface) ${compact ? "p-2.5" : "p-3 sm:p-4"}`}
          >
            <span
              className={`block text-(--muted) ${compact ? "mb-1.5 text-[13px]" : "mb-2.5 text-[13px]"}`}
            >
              {label}
            </span>
            <span className="flex flex-wrap gap-2">
              {parts.map((part) => (
                <span
                  key={part}
                  className={`selectable flex-auto rounded-sm bg-(--accent)/10 text-center font-medium text-(--fg) ${
                    compact
                      ? "px-2 py-1 text-[13px]"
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
