import { CopyEmail } from "@/presentation/terminal/CopyEmail"
import { useState } from "react"
import {
  GithubLogoIcon,
  LinkedinLogoIcon,
  EnvelopeSimpleIcon,
  CheckCircleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react"
import { Link } from "react-router-dom"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { Button } from "@/presentation/components/ui/Button/Button"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { Card } from "@/presentation/components/ui/Card/Card"
import { WhatsappIcon } from "@/presentation/components/ui/WhatsappIcon/WhatsappIcon"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { SITE } from "@/infrastructure/data/site.data"

const CONTACT_LINKS = [
  {
    key: "whatsapp",
    icon: WhatsappIcon,
    href: SITE.whatsapp.href,
    handle: SITE.whatsapp.label,
    labelKey: "whatsapp_label" as const,
  },
  {
    key: "github",
    icon: GithubLogoIcon,
    href: SITE.github,
    handle: "@Lusk1nha",
    labelKey: "github_label" as const,
  },
  {
    key: "linkedin",
    icon: LinkedinLogoIcon,
    href: SITE.linkedin,
    handle: "/in/olucaspedro",
    labelKey: "linkedin_label" as const,
  },
  {
    key: "email",
    icon: EnvelopeSimpleIcon,
    href: `mailto:${SITE.email}`,
    handle: SITE.email,
    labelKey: "email_label" as const,
  },
]

type FormState = "idle" | "submitting" | "success" | "error" | "ratelimited"

export function ContactSection({ titleAs = "h2" }: { titleAs?: "h1" | "h2" }) {
  const { t } = useLanguage()
  const [formState, setFormState] = useState<FormState>("idle")
  const [fields, setFields] = useState({ name: "", email: "", message: "" })
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setFields((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormState("submitting")

    const form = e.currentTarget
    const honeypot = (form.elements.namedItem("_gotcha") as HTMLInputElement)
      ?.value

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, _gotcha: honeypot }),
      })
      if (res.status === 429) {
        setFormState("ratelimited")
        return
      }
      if (!res.ok) throw new Error()
      setFormState("success")
    } catch {
      setFormState("error")
    }
  }

  const inputClass =
    "w-full rounded-sm border border-(--border) bg-(--surface-2) px-3 py-2.5 text-[16px] text-(--fg) sm:text-[14px] placeholder:text-(--muted) transition-colors focus:border-(--accent)/60 focus:ring-1 focus:ring-(--accent)/20"

  const labelClass =
    "block mb-1 text-[13px] font-medium tracking-widest text-(--muted) uppercase"

  return (
    <section aria-labelledby="contact-title" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <SectionTitle
          id="contact-title"
          as={titleAs}
          title={t.contact.title}
          subtitle={t.contact.subtitle}
        />

        <div className="space-y-8">
          <CopyEmail />

          <Card accentTop className="p-6">
            <p className="mb-6 text-sm leading-relaxed text-(--muted)">
              {t.contact.description}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {CONTACT_LINKS.map(
                ({ key, icon: Icon, href, handle, labelKey }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="selectable flex items-center gap-3 rounded-sm border border-(--border) px-3 py-3"
                  >
                    <Icon
                      size={16}
                      className="shrink-0 text-(--muted)"
                      style={{ color: undefined }}
                    />
                    <div className="min-w-0">
                      <p className="text-[13px] text-(--muted)">
                        {t.contact[labelKey]}
                      </p>
                      <p className="truncate text-[13px] font-medium text-(--fg)">
                        {handle}
                      </p>
                    </div>
                  </a>
                )
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`mailto:${SITE.email}`}
                className={buttonClass({
                  variant: "default",
                  size: "lg",
                  className: "w-full sm:w-auto",
                })}
              >
                <EnvelopeSimpleIcon size={14} />
                {t.contact.cta}
              </a>
              <Link
                to="/cv"
                className={buttonClass({
                  variant: "outline",
                  size: "lg",
                  className: "w-full sm:w-auto",
                })}
              >
                {t.contact.cta_cv}
              </Link>
            </div>
          </Card>

          {/* Contact form */}
          <Card className="p-6">
            {formState === "success" ? (
              <div
                role="status"
                className="flex flex-col items-center gap-3 py-6 text-center"
              >
                <CheckCircleIcon
                  size={36}
                  className="text-(--accent)"
                  weight="duotone"
                />
                <p className="text-sm font-semibold text-(--fg)">
                  {t.contact.form.success_title}
                </p>
                <p className="text-[13px] text-(--muted)">
                  {t.contact.form.success_message}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate data-clarity-mask="True">
                {/* Honeypot — hidden from real users, bots fill it */}
                <input
                  name="_gotcha"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className={labelClass}>
                      {t.contact.form.name_label}
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder={t.contact.form.name_placeholder}
                      value={fields.name}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className={labelClass}>
                      {t.contact.form.email_label}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder={t.contact.form.email_placeholder}
                      value={fields.email}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="contact-message" className={labelClass}>
                    {t.contact.form.message_label}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={5}
                    placeholder={t.contact.form.message_placeholder}
                    value={fields.message}
                    onChange={handleChange}
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {(formState === "error" || formState === "ratelimited") && (
                  <div
                    className="mt-3 flex items-center gap-2 rounded-sm border border-(--destructive)/40 px-3 py-2"
                    role="alert"
                  >
                    <WarningCircleIcon
                      size={14}
                      className="shrink-0 text-(--destructive)"
                    />
                    <p className="text-[13px] text-(--destructive)">
                      {formState === "ratelimited"
                        ? t.contact.form.rate_limited_message
                        : t.contact.form.error_message}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex items-center gap-3">
                  <Button
                    type="submit"
                    variant="default"
                    size="lg"
                    disabled={
                      formState === "submitting" || formState === "ratelimited"
                    }
                    className="w-full sm:w-auto"
                  >
                    {formState === "submitting"
                      ? t.contact.form.submitting
                      : t.contact.form.submit}
                  </Button>
                  {formState === "error" && (
                    <button
                      type="button"
                      onClick={() => setFormState("idle")}
                      className="text-[13px] text-(--muted) underline underline-offset-2 hover:text-(--fg)"
                    >
                      {t.contact.form.retry}
                    </button>
                  )}
                </div>
              </form>
            )}
          </Card>

          <div className="rounded-sm border border-(--border) bg-(--surface) p-5">
            <p className="mb-3 text-[13px] font-semibold tracking-widest text-(--muted) uppercase">
              {t.contact.topics_title}
            </p>
            <div className="flex flex-wrap gap-2">
              {t.contact.topics.map((op) => (
                <span
                  key={op}
                  className="rounded-sm border border-(--accent)/30 bg-(--accent)/8 px-2.5 py-1 text-[13px] text-(--accent)"
                >
                  {op}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
