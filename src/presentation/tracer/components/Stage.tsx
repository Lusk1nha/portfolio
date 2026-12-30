import type { ReactNode } from "react"

/** The words on one side and the fingerprint on the other; it goes above them
 *  where there is only one column. */
export function Stage({ children }: { children: ReactNode }) {
  return (
    <section className="flat:grid flat:grid-cols-[minmax(0,1fr)_150px] flat:items-center flat:gap-4 flat:py-3 mx-auto flex max-w-7xl flex-col px-4 pb-6 sm:px-6 lg:grid lg:min-h-[min(calc(100dvh-3.8125rem),760px)] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-8 lg:px-12 lg:py-6">
      <div
        aria-hidden
        data-print-anchor
        className="flat:col-start-2 flat:row-start-1 flat:h-56! h-46 shrink-0 lg:col-start-2 lg:row-start-1 lg:h-full lg:min-h-[420px] max-lg:[@media(max-height:700px)]:h-28"
      />
      <div className="flat:col-start-1 flat:row-start-1 min-w-0 lg:col-start-1 lg:row-start-1">
        {children}
      </div>
    </section>
  )
}
