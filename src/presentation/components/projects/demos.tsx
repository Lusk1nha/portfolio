import { useLanguage } from "@/presentation/contexts/useLanguage"

/** A price falling, then holding: what Baixou watches for. */
export function PriceDrop() {
  const { t } = useLanguage()
  return (
    <figure className="rounded-sm border border-(--border) p-3">
      <svg viewBox="0 0 200 80" fill="none" className="w-full">
        <path
          className="draw"
          pathLength={1}
          d="M2 14 L30 18 L52 12 L80 30 L104 27 L128 46 L152 44 L174 66 L198 70"
          stroke="var(--accent)"
          strokeWidth="2"
        />
      </svg>
      <figcaption className="mt-2 text-[13px] text-(--fg)">
        {t.projects.preview.price}
      </figcaption>
    </figure>
  )
}

/** A ticket and the answer a local model drafts for it. */
export function Ticket() {
  const { t } = useLanguage()
  return (
    <div className="space-y-2 text-[13px]">
      <p className="rounded-sm border border-(--border) p-3 text-(--fg)">
        {t.projects.preview.ticket}
      </p>
      <p className="reply ml-6 rounded-sm border border-(--accent) p-3 text-(--fg)">
        {t.projects.preview.reply}
      </p>
    </div>
  )
}
