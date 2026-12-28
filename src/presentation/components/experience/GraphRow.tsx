import type { ReactNode } from "react"

/**
 * A line of `git log --graph`: the gutter with its stretch of history, drawn as
 * it scrolls into view, and whatever happened there.
 */
export function GraphRow({
  node,
  last,
  children,
}: {
  node: "commit" | "head" | "merge" | "gap"
  last: boolean
  children: ReactNode
}) {
  return (
    <li className="relative pb-6 pl-9">
      {!last && (
        <span
          aria-hidden
          className={`graph-line absolute top-2 -bottom-2 left-[5.5px] w-px ${
            node === "gap" ? "graph-line-gap" : "bg-(--accent)"
          }`}
        />
      )}
      {node === "merge" ? (
        // A side branch joining the main line: the old level into the new one.
        <svg
          aria-hidden
          viewBox="0 0 24 44"
          className="absolute -top-3 left-0 h-11 w-6 overflow-visible"
          fill="none"
          stroke="var(--accent)"
        >
          <path d="M6 44C6 32 18 34 18 22S6 12 6 0" />
          <circle cx="18" cy="22" r="4" fill="var(--bg)" />
          <circle cx="6" cy="0" r="3" fill="var(--accent)" />
        </svg>
      ) : (
        <span
          aria-hidden
          className={`absolute top-1.5 left-0 size-3 rounded-full border-2 ${
            node === "gap"
              ? "border-dashed border-(--muted) bg-(--bg)"
              : node === "head"
                ? "border-(--accent) bg-(--accent)"
                : "border-(--accent) bg-(--bg)"
          }`}
        />
      )}
      {children}
    </li>
  )
}
