import {
  ArrowRightIcon,
  EnvelopeSimpleIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
  MapPinIcon,
} from "@phosphor-icons/react"
import { useRef } from "react"
import { Link } from "react-router-dom"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { WhatsappIcon } from "@/presentation/components/ui/WhatsappIcon/WhatsappIcon"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { LivingTerminal } from "@/presentation/terminal/LivingTerminal"
import { SITE } from "@/infrastructure/data/site.data"
import { Backdrop } from "@/presentation/backdrop/Backdrop"
import { ImmersiveEntry } from "@/presentation/immersive/entry/ImmersiveEntry"
import { Portrait } from "./Portrait"

const SOCIAL_LINKS = [
  { icon: GithubLogoIcon, href: SITE.github, label: "GitHub" },
  { icon: LinkedinLogoIcon, href: SITE.linkedin, label: "LinkedIn" },
  { icon: WhatsappIcon, href: SITE.whatsapp.href, label: "WhatsApp" },
  { icon: EnvelopeSimpleIcon, href: `mailto:${SITE.email}`, label: "Email" },
]

export function Hero() {
  const { t } = useLanguage()
  const { clients } = useCatalog()
  const hole = useRef<HTMLDivElement>(null)

  return (
    <section className="relative overflow-hidden px-4 py-8 sm:px-6 sm:py-16 lg:pt-12">
      <Backdrop home={hole} />

      <div className="relative mx-auto max-w-6xl">
        {/* The source order is the phone order; the terminal comes last. */}
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[1.1fr_1fr] lg:content-center lg:items-start">
          <div data-quiet className="lg:self-center">
            <div className="flex items-center gap-4 lg:block">
              <Portrait />
              <div className="lg:mt-5">
                <h1 className="text-[clamp(1.9rem,6vw,3.5rem)] leading-[1.02] font-extrabold tracking-tight text-balance text-(--fg)">
                  {t.hero.name}
                </h1>
                {t.hero.name_note && (
                  <p aria-hidden className="text-[13px] text-(--muted)">
                    {t.hero.name_note}
                  </p>
                )}
              </div>
            </div>
            <p className="mt-3 text-lg font-semibold text-(--accent) sm:text-xl">
              {t.hero.title}
            </p>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-(--fg)">
              {t.hero.proof}
            </p>

            <div className="mt-4 border-t border-(--border) pt-3">
              <p id="hero-clients" className="text-[13px] text-(--muted)">
                {t.hero.clients_label}
              </p>
              <ul
                aria-labelledby="hero-clients"
                className="-mx-2 mt-1 flex flex-wrap font-display text-[16px] font-bold text-(--fg) sm:text-lg"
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

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link to="/projects" viewTransition className={buttonClass()}>
                {t.hero.cta_projects}
              </Link>
              <Link to="/cv" className={buttonClass({ variant: "outline" })}>
                {t.hero.cta_cv}
              </Link>
              <Link to="/contact" className={buttonClass({ variant: "ghost" })}>
                {t.hero.cta_contact}
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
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

          <div className="flex flex-col">
            <div data-quiet>
              <LivingTerminal />
              <p className="mt-2 text-[13px] text-(--muted)">{t.hero.dust}</p>
              <ImmersiveEntry />
            </div>
            {/* The black hole rises behind the terminal, or on phones, where that
                comes first, at the end. Pressing it lets dust go, as anywhere
                else in the hero; only the words inside its shadow lead away. */}
            <div
              ref={hole}
              className="-mb-8 flex h-60 items-end justify-center pb-9 sm:-mb-16 lg:order-first lg:mb-0 lg:h-48 lg:pb-12"
            >
              <Link
                to="/lab#black-hole"
                className="flex min-h-11 w-32 items-center justify-center text-center text-[13px] leading-snug text-balance text-(--fg) underline decoration-(--accent) underline-offset-4 hover:text-(--accent)"
              >
                <span>
                  {t.hero.hole}
                  <ArrowRightIcon
                    size={12}
                    aria-hidden
                    className="ml-1 inline"
                  />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
