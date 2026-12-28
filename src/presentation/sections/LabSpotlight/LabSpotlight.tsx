import { ArrowRightIcon } from "@phosphor-icons/react"
import { Link } from "react-router-dom"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { useLanguage } from "@/presentation/contexts/useLanguage"

/** A still of the collision, edge to edge. The simulation itself stays in the lab. */
export function LabSpotlight() {
  const { t } = useLanguage()

  return (
    <section
      aria-labelledby="lab-title"
      // The sky is dark in every theme.
      className="relative isolate flex min-h-[min(85svh,52rem)] items-end overflow-hidden bg-[#04050a] text-white"
    >
      <img
        src="/lab/galaxies.webp"
        alt=""
        width={1600}
        height={900}
        loading="lazy"
        decoding="async"
        className="drift-in-view absolute inset-0 -z-10 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/35 via-45% to-transparent" />
      <div className="mx-auto w-full max-w-6xl px-4 pt-72 pb-12 sm:px-6 sm:pb-16 xl:px-0">
        <p className="text-[13px] text-white/75">{t.lab.subtitle}</p>
        <h2
          id="lab-title"
          className="mt-2 max-w-3xl text-4xl leading-[1.05] font-extrabold text-balance sm:text-6xl"
        >
          {t.lab.experiments.galaxies.title}
        </h2>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/85">
          {t.lab.spotlight}
        </p>
        <Link
          to="/lab"
          className={buttonClass({ variant: "default", className: "mt-7" })}
        >
          {t.lab.open}
          <ArrowRightIcon size={16} aria-hidden />
        </Link>
      </div>
    </section>
  )
}
