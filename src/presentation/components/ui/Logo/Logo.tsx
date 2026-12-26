import { BRAND } from "@/infrastructure/data/brand.data"

/** Small-size mark. Letters take the text colour, details the theme accent. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={BRAND.viewBox} aria-hidden className={className}>
      {BRAND.letters.map((d) => (
        <path key={d} d={d} fill="currentColor" fillRule="evenodd" />
      ))}
      <path d={BRAND.cursor} fill="var(--accent)" />
      <circle {...BRAND.dot} fill="var(--accent)" />
    </svg>
  )
}
