import { DEMOS, type Tool } from "./demos"

export function ToolDemo({ tool }: { tool: Tool }) {
  const { file, lines } = DEMOS[tool]
  return (
    <div
      aria-hidden
      className="overflow-hidden rounded-sm border border-(--border) bg-(--bg) font-mono text-[13px]"
    >
      <p className="border-b border-(--border) px-4 py-2 text-(--muted)">
        {file}
      </p>
      <ul className="grid gap-2 p-4">
        {lines.map(([key, secret, marker], i) => (
          <li
            key={key}
            className="swap flex whitespace-nowrap"
            style={{ "--i": i } as React.CSSProperties}
          >
            <span className="whitespace-pre text-(--muted)">{key}</span>
            {/* Both in one cell, so the line never changes its width. */}
            <span className="grid">
              <span className="swap-out col-start-1 row-start-1 text-(--destructive)">
                {secret}
              </span>
              <span className="swap-in col-start-1 row-start-1 font-bold text-(--accent)">
                {marker}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
