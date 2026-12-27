import {
  EnvelopeIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
  MapPinIcon,
} from "@phosphor-icons/react"
import { Link } from "react-router-dom"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { LivingTerminal } from "@/presentation/terminal/LivingTerminal"
import { SITE } from "@/infrastructure/data/site.data"
import { Backdrop } from "@/presentation/backdrop/Backdrop"
import { Portrait } from "./Portrait"

const SOCIAL_LINKS = [
  { icon: GithubLogoIcon, href: SITE.github, label: "GitHub" },
  { icon: LinkedinLogoIcon, href: SITE.linkedin, label: "LinkedIn" },
  { icon: EnvelopeIcon, href: `mailto:${SITE.email}`, label: "Email" },
]

export function Hero() {
  const { t } = useLanguage()
  const { clients } = useCatalog()

  return (
    <section className="relative overflow-hidden px-4 py-8 sm:px-6 sm:py-16">
      <Backdrop />

      <div className="relative mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <Portrait />
            <h1 className="mt-5 text-[clamp(2.25rem,8vw,4rem)] leading-[1.02] font-extrabold tracking-tight text-balance text-(--fg)">
              {t.hero.name}
            </h1>
            {t.hero.name_note && (
              <p aria-hidden className="text-[13px] text-(--muted)">
                {t.hero.name_note}
              </p>
            )}
            <p className="mt-3 text-lg font-semibold text-(--accent) sm:text-xl">
              {t.hero.title}
            </p>
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-(--fg)">
              {t.hero.proof}
            </p>
            <p className="mt-3 text-[13px] text-(--muted)">
              {SITE.stack.join(" · ")}
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/projects" className={buttonClass()}>
                {t.hero.cta_projects}
              </Link>
              <Link to="/cv" className={buttonClass({ variant: "outline" })}>
                {t.hero.cta_cv}
              </Link>
              <Link to="/contact" className={buttonClass({ variant: "ghost" })}>
                {t.hero.cta_contact}
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="flex items-center gap-1.5 text-[13px] text-(--muted)">
                <MapPinIcon size={13} aria-hidden />
                {t.hero.location}
              </span>
              <span className="flex items-center gap-1">
                {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="selectable flex size-11 items-center justify-center rounded-sm text-(--muted)"
                  >
                    <Icon size={17} aria-hidden />
                  </a>
                ))}
              </span>
            </div>
          </div>

          <LivingTerminal />
        </div>

        <div className="mt-10 border-t border-(--border) pt-5">
          <p id="hero-clients" className="text-[13px] text-(--muted)">
            {t.hero.clients_label}
          </p>
          <ul
            aria-labelledby="hero-clients"
            className="mt-2 flex flex-wrap gap-x-6 gap-y-1 font-display text-[17px] font-bold text-(--fg) sm:text-xl"
          >
            {clients.map(({ id, name }) => (
              <li key={id}>
                <Link
                  to="/clients"
                  className="selectable flex min-h-11 items-center rounded-sm px-2"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
