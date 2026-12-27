import { useLanguage } from "@/presentation/contexts/useLanguage"
import { LANGUAGE_REGISTRY } from "@/domain/value-objects/Language"
import { motionPreference } from "@/presentation/motion/motionPreference"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"

/** The strip a running system shows: where, in what language, and motion. */
export function StatusBar() {
  const { t, language } = useLanguage()
  // Until the device is known, show the default the server rendered.
  const animate = useMotionPolicy()?.animate ?? true

  return (
    <div className="sticky bottom-0 z-30 border-t border-(--border) bg-(--surface)">
      <div className="mx-auto flex h-11 max-w-6xl items-center gap-4 px-4 text-[13px] text-(--muted) sm:px-6">
        <span aria-hidden className="size-2 rounded-full bg-(--success)" />
        <span>{LANGUAGE_REGISTRY[language].name}</span>
        <span>UTC-3</span>
        <button
          type="button"
          aria-pressed={animate}
          onClick={() => motionPreference.set(animate ? "off" : "on")}
          className="selectable ml-auto h-11 cursor-pointer rounded-sm px-3"
        >
          {t.status.motion}: {animate ? t.status.on : t.status.off}
        </button>
      </div>
    </div>
  )
}
