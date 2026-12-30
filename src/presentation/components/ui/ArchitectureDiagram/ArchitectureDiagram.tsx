import type { CSSProperties } from "react"
import type { ArchitectureLayer } from "@/domain/entities/Project"
import { useLanguage } from "@/presentation/contexts/useLanguage"

interface ArchitectureDiagramProps {
  layers: readonly ArchitectureLayer[]
  compact?: boolean
}

/** A layer of the main flow and the side paths it calls. */
interface Step {
  readonly layer: ArchitectureLayer
  readonly sides: ArchitectureLayer[]
}

function steps(layers: readonly ArchitectureLayer[]): Step[] {
  const out: Step[] = []
  for (const layer of layers) {
    if (layer.branch && out.length) out.at(-1)!.sides.push(layer)
    else out.push({ layer, sides: [] })
  }
  return out
}

/**
 * A system from top to bottom: what each layer does in plain words, what it is
 * made of and how it is reached. A side path sits inside the layer that calls
 * it, so the main line never passes through empty space.
 */
export function ArchitectureDiagram({
  layers,
  compact = false,
}: ArchitectureDiagramProps) {
  const { t } = useLanguage()

  const body = ({ label, note, nodes, planned = [] }: ArchitectureLayer) => (
    <>
      <p
        className={`font-display font-bold text-(--fg) ${compact ? "text-[14px]" : "text-[17px] sm:text-[19px]"}`}
      >
        {label}
      </p>
      {!compact && (
        <p className="mt-1 max-w-xl font-[system-ui,sans-serif] text-[15px] leading-relaxed text-(--muted)">
          {note}
        </p>
      )}
      <ul className={`flex flex-wrap gap-1.5 ${compact ? "mt-1.5" : "mt-3"}`}>
        {[...nodes, ...planned].map((node, n) => (
          <li
            key={node}
            className={`rounded-sm border px-2 py-0.5 text-[12px] ${
              n < nodes.length
                ? "border-(--accent)/35 bg-(--accent)/10 text-(--fg)"
                : "border-dashed border-(--muted) text-(--muted)"
            }`}
          >
            {node}
            {n >= nodes.length && (
              <span className="sr-only"> ({t.projects.planned})</span>
            )}
          </li>
        ))}
      </ul>
    </>
  )

  return (
    <div>
      <ol>
        {steps(layers).map(({ layer, sides }, i) => (
          <li
            key={layer.label}
            className="layer"
            style={{ "--i": i } as CSSProperties}
          >
            {i > 0 && (
              <span className={`layer-link ${compact ? "h-6" : "h-9"}`}>
                {layer.via && (
                  <span className="text-[12px] text-(--muted)">
                    {layer.via}
                  </span>
                )}
              </span>
            )}
            <div
              className={`rounded-lg border border-(--border) bg-(--bg) ${compact ? "p-2.5" : "p-4 sm:p-5"}`}
            >
              {body(layer)}
              {sides.map((side) => (
                <div
                  key={side.label}
                  className={`rounded-md border border-dashed border-(--accent)/45 ${compact ? "mt-2.5 p-2.5" : "mt-4 p-3 sm:p-4"}`}
                >
                  {side.via && (
                    <p className="mb-1 text-[12px] text-(--muted)">
                      <span aria-hidden>↳ </span>
                      {side.via}
                    </p>
                  )}
                  {body(side)}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {layers.some(({ planned }) => planned?.length) && (
        <p
          aria-hidden
          className="mt-4 flex items-center gap-2 text-[12px] text-(--muted)"
        >
          <span className="h-3 w-5 rounded-sm border border-dashed border-(--muted)" />
          {t.projects.planned}
        </p>
      )}
    </div>
  )
}
