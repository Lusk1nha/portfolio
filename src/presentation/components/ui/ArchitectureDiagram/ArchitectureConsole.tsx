import { useRef } from "react"
import type { ArchitectureLayer } from "@/domain/entities/Project"
import { Backdrop } from "@/presentation/backdrop/Backdrop"
import { TerminalWindow } from "@/presentation/terminal/TerminalWindow"
import { ArchitectureDiagram } from "./ArchitectureDiagram"

/**
 * The diagram in a terminal window, with the home's black hole in dots rising
 * behind it.
 */
export function ArchitectureConsole({
  name,
  layers,
}: {
  name: string
  layers: readonly ArchitectureLayer[]
}) {
  const hole = useRef<HTMLDivElement>(null)

  return (
    <section className="relative -mx-4 overflow-hidden px-4 sm:mx-0 sm:px-0">
      <Backdrop home={hole} />
      <div ref={hole} aria-hidden className="h-36 sm:h-48" />
      <div data-quiet className="relative">
        <TerminalWindow title={`lucas@portfolio:~/${name}`}>
          <div className="p-4 sm:p-6">
            <p aria-hidden className="mb-4 text-[13px] text-(--fg)">
              $ ./architecture
            </p>
            <ArchitectureDiagram layers={layers} />
          </div>
        </TerminalWindow>
      </div>
    </section>
  )
}
