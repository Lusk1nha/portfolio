import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { localText } from "@/domain/value-objects/LocalText"
import type { Shot } from "@/presentation/data/projectShots"

interface ProjectShotProps {
  shot: Shot
  /** The `sizes` attribute for the layout the image sits in. */
  sizes: string
  className?: string
}

export function ProjectShot({ shot, sizes, className = "" }: ProjectShotProps) {
  const { language } = useLanguage()
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={shot.avif} sizes={sizes} />
      <img
        src={shot.fallback}
        width={shot.width}
        height={shot.height}
        alt={localText(shot.alt, language)}
        loading="lazy"
        decoding="async"
        className={className}
      />
    </picture>
  )
}
