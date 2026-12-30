/** Covers the page while something is held over it. */
export function DropTarget({ label }: { label: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-bg/85"
    >
      <div className="rise grid aspect-square w-[min(80vw,26rem)] animate-pulse place-items-center rounded-full border-2 border-dashed border-accent text-center font-display text-3xl font-extrabold text-accent shadow-[0_0_80px_color-mix(in_srgb,var(--accent)_35%,transparent),inset_0_0_80px_color-mix(in_srgb,var(--accent)_20%,transparent)]">
        {label}
      </div>
    </div>
  )
}
