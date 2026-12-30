import { Card } from "@/presentation/components/ui/Card/Card"
import type { Dictionary } from "../i18n"

export function Differentials({ t }: { t: Dictionary }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 lg:px-12">
      <h2 className="mb-4 text-2xl font-extrabold">{t.whyTitle}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {t.why.map(([title, text, before, after]) => (
          <li key={title} className="drift-in-view grid">
            <Card hover accentTop className="rounded-xl">
              <div className="flex h-full flex-col gap-2 p-4">
                <h3 className="text-base font-extrabold">{title}</h3>
                <p className="text-[13px] text-muted">{text}</p>
                <code className="mt-auto block rounded-lg bg-bg px-3 py-2 text-[11px] leading-relaxed break-all">
                  <span className="proof-before block text-destructive">
                    {before}
                  </span>
                  <span className="proof-after block font-bold text-accent">
                    → {after}
                  </span>
                </code>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}
