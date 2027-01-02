import { SITE } from "@/infrastructure/data/site.data"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { CopyEmail } from "@/presentation/terminal/CopyEmail"
import { Heading } from "./Heading"

export function ContactPanel() {
  const { t } = useLanguage()
  return (
    <>
      <Heading command={t.contact.subtitle}>{t.contact.title}</Heading>
      <CopyEmail />
      <p className="im-links">
        {[
          [t.contact.whatsapp_label, SITE.whatsapp.href],
          [t.contact.linkedin_label, SITE.linkedin],
          [t.contact.github_label, SITE.github],
        ].map(([label, href]) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="im-action"
          >
            {label} ↗
          </a>
        ))}
      </p>
    </>
  )
}
