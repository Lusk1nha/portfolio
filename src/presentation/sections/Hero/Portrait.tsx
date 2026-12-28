import avatar96Avif from "@/assets/avatar-96.avif"
import avatar192Avif from "@/assets/avatar-192.avif"
import avatar288Avif from "@/assets/avatar-288.avif"
import avatar96Webp from "@/assets/avatar-96.webp"
import avatar192Webp from "@/assets/avatar-192.webp"
import avatar288Webp from "@/assets/avatar-288.webp"
import { useLanguage } from "@/presentation/contexts/useLanguage"

const AVIF = `${avatar96Avif} 1x, ${avatar192Avif} 2x, ${avatar288Avif} 3x`
const WEBP = `${avatar96Webp} 1x, ${avatar192Webp} 2x, ${avatar288Webp} 3x`

/** The photo in an amber duotone: treated, and still plainly the person. */
export function Portrait() {
  const { t } = useLanguage()

  return (
    <span className="duotone inline-block size-24 overflow-hidden rounded-md border border-(--accent)">
      <picture>
        <source type="image/avif" srcSet={AVIF} />
        <img
          src={avatar192Webp}
          srcSet={WEBP}
          width={96}
          height={96}
          alt={t.hero.portrait_alt}
          className="size-full object-cover"
        />
      </picture>
    </span>
  )
}
