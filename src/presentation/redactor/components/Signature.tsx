import {
  ArrowRightIcon,
  CodeIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
} from "@phosphor-icons/react"
import avatar96Avif from "@/assets/avatar-96.avif"
import avatar192Avif from "@/assets/avatar-192.avif"
import avatar96Webp from "@/assets/avatar-96.webp"
import avatar192Webp from "@/assets/avatar-192.webp"
import { type Language, localizedPath } from "@/domain/value-objects/Language"
import { SITE } from "@/infrastructure/data/site.data"
import { toolButton } from "../buttons"
import type { Dictionary } from "../i18n"

const SOURCE = `${SITE.github}/portfolio`

/** Who made this, said plainly, with the ways to see more. */
export function Signature({
  t,
  language,
}: {
  t: Dictionary
  language: Language
}) {
  const links = [
    { href: SITE.github, label: "GitHub", Icon: GithubLogoIcon },
    { href: SITE.linkedin, label: "LinkedIn", Icon: LinkedinLogoIcon },
    { href: SOURCE, label: t.code, Icon: CodeIcon },
  ]

  return (
    // Room under it for the bar that stays at the bottom of a phone.
    <footer className="relative border-t border-border bg-bg/80 px-4 pt-10 pb-28 sm:px-6 lg:pb-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 text-center lg:flex-row lg:px-6 lg:text-left">
        <span className="duotone inline-block size-20 shrink-0 overflow-hidden rounded-full border-2 border-accent shadow-[0_0_40px_-6px_var(--accent)]">
          <picture>
            <source
              type="image/avif"
              srcSet={`${avatar96Avif} 1x, ${avatar192Avif} 2x`}
            />
            <img
              src={avatar192Webp}
              srcSet={`${avatar96Webp} 1x, ${avatar192Webp} 2x`}
              width={80}
              height={80}
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          </picture>
        </span>
        <div className="mr-auto max-lg:mx-auto">
          <p className="text-xs text-muted">{t.madeBy}</p>
          <p className="font-display text-2xl font-extrabold text-fg sm:text-3xl">
            {SITE.name}
          </p>
          <p className="text-[13px] font-bold text-accent">{SITE.role}</p>
          <p className="mt-2 text-[13px] text-muted">{t.madeMore}</p>
        </div>
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <a
            href={localizedPath(language, "/")}
            className={toolButton("default")}
          >
            {t.portfolio}
            <ArrowRightIcon size={16} aria-hidden />
          </a>
          <ul className="flex gap-2">
            {links.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="grid size-12 place-items-center rounded-lg border border-border bg-surface text-fg transition-colors hover:border-accent hover:text-accent"
                >
                  <Icon size={20} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
