import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { ContactSection } from "@/presentation/sections/ContactSection/ContactSection"
import { useSeo } from "@/presentation/hooks/useSeo"

export function ContactPage() {
  const { t } = useLanguage()

  useSeo({
    ...t.seo.contact,
    path: "/contact",
    image: "contact",
  })

  return <ContactSection titleAs="h1" />
}
