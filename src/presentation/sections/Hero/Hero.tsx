import { useState, useRef } from "react"
import {
  GithubLogoIcon,
  LinkedinLogoIcon,
  EnvelopeIcon,
  MapPinIcon,
  GraduationCapIcon,
  TranslateIcon,
} from "@phosphor-icons/react"
import { Link } from "react-router-dom"
import { Badge } from "@/presentation/components/ui/Badge/Badge"
import { buttonClass } from "@/presentation/components/ui/Button/Button"
import { Tag } from "@/presentation/components/ui/Tag/Tag"
import { InteractiveTerminal } from "@/presentation/components/ui/InteractiveTerminal/InteractiveTerminal"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { getYearsLabel } from "@/domain/value-objects/YearsOfExperience"
import avatar96Avif from "@/assets/avatar-96.avif"
import avatar192Avif from "@/assets/avatar-192.avif"
import avatar288Avif from "@/assets/avatar-288.avif"
import avatar96Webp from "@/assets/avatar-96.webp"
import avatar192Webp from "@/assets/avatar-192.webp"
import avatar288Webp from "@/assets/avatar-288.webp"

const AVATAR_AVIF = `${avatar96Avif} 1x, ${avatar192Avif} 2x, ${avatar288Avif} 3x`
const AVATAR_WEBP = `${avatar96Webp} 1x, ${avatar192Webp} 2x, ${avatar288Webp} 3x`

const SOCIAL_LINKS = [
  {
    icon: GithubLogoIcon,
    href: "https://github.com/Lusk1nha",
    label: "GitHub",
  },
  {
    icon: LinkedinLogoIcon,
    href: "https://www.linkedin.com/in/olucaspedro/",
    label: "LinkedIn",
  },
  {
    icon: EnvelopeIcon,
    href: "mailto:lucaspedro517@gmail.com",
    label: "Email",
  },
]

const AVATAR_CLICKS_TO_TRIGGER = 5

export function Hero() {
  const { t, language } = useLanguage()
  const yearsLabel = getYearsLabel(language)
  const avatarClicksRef = useRef(0)
  const [showEgg, setShowEgg] = useState(false)

  function handleAvatarClick() {
    avatarClicksRef.current += 1
    if (avatarClicksRef.current >= AVATAR_CLICKS_TO_TRIGGER) {
      avatarClicksRef.current = 0
      setShowEgg(true)
      setTimeout(() => setShowEgg(false), 3500)
    }
  }

  const interests = [
    t.about.beyond.running.split("—")[0].trim(),
    t.about.beyond.coffee,
    t.about.beyond.gaming,
  ]

  return (
    <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
      {/* Grid background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(var(--border) 1px, transparent 1px),
            linear-gradient(90deg, var(--border) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
          opacity: 0.3,
        }}
      />
      {/* Radial fade — stays in place to maintain edge softening */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, transparent 60%, var(--bg) 100%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          {/* Left: copy */}
          <div className="rise space-y-5">
            {/* Avatar with easter egg */}
            <div>
              <div
                className="relative inline-block cursor-pointer select-none"
                onClick={handleAvatarClick}
                title="..."
              >
                <div
                  className="absolute -inset-0.5 rounded-full opacity-60 blur-sm"
                  style={{ background: "var(--accent)" }}
                />
                <picture>
                  <source type="image/avif" srcSet={AVATAR_AVIF} />
                  <img
                    src={avatar192Webp}
                    srcSet={AVATAR_WEBP}
                    width={96}
                    height={96}
                    alt="Portrait of Lucas Pedro da Hora, Senior Full Stack Developer"
                    className="relative size-24 rounded-full object-cover ring-2 ring-(--accent) ring-offset-2 ring-offset-(--bg)"
                    draggable={false}
                  />
                </picture>
                <span
                  className="absolute right-0.5 bottom-0.5 size-3.5 rounded-full border-2 border-(--bg)"
                  style={{ background: "var(--success)" }}
                  title="Online"
                />

                {showEgg && (
                  <div className="absolute -top-9 left-1/2 -translate-x-1/2 rounded-sm border border-(--accent)/40 bg-(--surface) px-2.5 py-1 text-[12px] whitespace-nowrap text-(--accent) shadow-lg">
                    try 'secret' in the terminal
                  </div>
                )}
              </div>
            </div>

            <div>
              <Badge variant="accent" pulse>
                {t.hero.badge}
              </Badge>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-(--muted)">{t.hero.greeting}</p>
              <h1 className="text-3xl leading-tight font-bold text-(--fg) sm:text-4xl">
                {t.hero.name}
              </h1>
              <p
                className="text-lg font-semibold"
                style={{ color: "var(--accent)" }}
              >
                {t.hero.title}
              </p>
              <p className="text-sm text-(--muted)">{t.hero.subtitle}</p>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-(--muted)">
              {t.hero.description.replace("{years}", yearsLabel)}
            </p>

            <div className="flex items-center gap-1.5 text-[13px] text-(--muted)">
              <MapPinIcon size={12} />
              {t.hero.location}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/projects"
                className={buttonClass({ variant: "default", size: "md" })}
              >
                {t.hero.cta_projects}
              </Link>
              <Link
                to="/contact"
                className={buttonClass({ variant: "outline", size: "md" })}
              >
                {t.hero.cta_contact}
              </Link>
              <Link
                to="/cv"
                className={buttonClass({ variant: "ghost", size: "md" })}
              >
                {t.hero.cta_cv}
              </Link>
            </div>

            <div className="flex items-center gap-2">
              {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-8 items-center justify-center rounded-sm border border-(--border) bg-(--surface) text-(--muted) transition-all hover:border-(--accent)/50 hover:text-(--accent)"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>

            {/* Extra info: education, languages, interests */}
            <div className="space-y-2 border-t border-(--border) pt-3">
              <div className="flex items-center gap-1.5 text-[13px] text-(--muted)">
                <GraduationCapIcon size={11} />
                <span>
                  {t.cv.education.degree} · FAM · {t.cv.education.period}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[13px] text-(--muted)">
                <TranslateIcon size={11} />
                <span>{t.hero.languages}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[12px] text-(--muted)">
                  {t.about.beyond.title}:
                </span>
                {interests.map((item) => (
                  <Tag key={item}>{item}</Tag>
                ))}
              </div>
            </div>
          </div>

          {/* Right: interactive terminal */}
          <div>
            <InteractiveTerminal />
          </div>
        </div>
      </div>
    </section>
  )
}
