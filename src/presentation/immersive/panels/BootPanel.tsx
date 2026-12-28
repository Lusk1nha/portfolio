import { useLanguage } from "@/presentation/contexts/useLanguage"
import { Heading } from "./Heading"

export function BootPanel() {
  const { t } = useLanguage()
  return (
    <>
      <Heading command="$ whoami">{t.hero.name}</Heading>
      <p className="im-accent">{t.hero.title}</p>
      <p>{t.hero.proof}</p>
    </>
  )
}
