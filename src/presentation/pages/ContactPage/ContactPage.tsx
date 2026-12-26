import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { ContactSection } from "@/presentation/sections/ContactSection/ContactSection"
import { useSeo } from "@/presentation/hooks/useSeo"

export function ContactPage() {
  const { t } = useLanguage()

  useSeo({
    title: "Contact",
    localTitle: t.contact.title,
    description:
      "Get in touch with Lucas Pedro da Hora about software architecture, React and Node.js platforms, AI automation and open source.",
    path: "/contact",
    image: "contact",
  })

  return <ContactSection titleAs="h1" />
}
