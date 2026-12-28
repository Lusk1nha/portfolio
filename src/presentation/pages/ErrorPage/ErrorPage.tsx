import { useRouteError, isRouteErrorResponse, Link } from "react-router-dom"

export function ErrorPage() {
  const error = useRouteError()

  const name = isRouteErrorResponse(error)
    ? `HTTP ${error.status}`
    : error instanceof Error
      ? error.name
      : "Error"

  const message = isRouteErrorResponse(error)
    ? error.statusText
    : error instanceof Error
      ? error.message
      : String(error ?? "An unexpected error occurred.")

  const stack =
    !isRouteErrorResponse(error) && error instanceof Error
      ? error.stack
      : undefined

  const timestamp = new Date().toISOString()

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--bg) px-4 py-16 font-mono">
      <div className="w-full max-w-2xl">
        <div className="rounded-sm border border-(--border) bg-(--surface)">
          {/* Chrome */}
          <div className="flex items-center gap-1.5 border-b border-(--border) bg-(--surface-2) px-3 py-2">
            <span className="size-2.5 rounded-full bg-(--muted)/40" />
            <span className="size-2.5 rounded-full bg-(--muted)/40" />
            <span className="size-2.5 rounded-full bg-(--muted)/40" />
            <span className="ml-2 text-[13px] text-(--muted)">
              bash — KERNEL PANIC
            </span>
          </div>

          {/* Output */}
          <div className="space-y-1 p-5 text-[13px]">
            <p style={{ color: "var(--destructive)" }}>
              [CRITICAL] Unhandled exception in lucas-portfolio.service
            </p>
            <p style={{ color: "var(--destructive)" }}>
              [CRITICAL] Process terminated with signal SIGSEGV
            </p>
            <p className="text-(--muted)">&nbsp;</p>

            <p className="text-(--muted)">
              <span style={{ color: "var(--accent)" }}>$</span> cat
              /var/log/portfolio/error.log
            </p>
            <p className="text-(--muted)">&nbsp;</p>

            {/* Error block */}
            <div className="rounded-sm border border-(--destructive)/30 bg-(--destructive)/5 p-3">
              <p style={{ color: "var(--destructive)" }}>
                {name}: {message}
              </p>
              {stack && (
                <div className="mt-2 space-y-0.5 text-(--muted) opacity-70">
                  {stack
                    .split("\n")
                    .slice(1, 5)
                    .map((line, i) => (
                      <p key={i} className="truncate">
                        {line.trim()}
                      </p>
                    ))}
                </div>
              )}
            </div>

            <p className="text-(--muted)">&nbsp;</p>
            <p className="text-(--muted)">
              <span style={{ color: "var(--accent)" }}>timestamp</span>
              &nbsp;&nbsp;{timestamp}
            </p>
            <p className="text-(--muted)">
              <span style={{ color: "var(--accent)" }}>url</span>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              {window.location.pathname}
            </p>
            <p className="text-(--muted)">&nbsp;</p>

            <p style={{ color: "var(--accent)" }}>
              $ systemctl restart portfolio.service
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 border-t border-(--border) px-5 py-4">
            <Link
              to="/"
              className="rounded-sm border border-(--accent)/40 bg-(--accent)/10 px-4 py-1.5 text-[13px] text-(--accent) transition-colors hover:bg-(--accent)/20"
            >
              ← back to home
            </Link>
            <button
              onClick={() => window.location.reload()}
              className="rounded-sm border border-(--border) px-4 py-1.5 text-[13px] text-(--muted) transition-colors hover:border-(--accent)/40 hover:text-(--accent)"
            >
              ↺ retry
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
