import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { Card } from "@/presentation/components/ui/Card/Card"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { useSeo } from "@/presentation/hooks/useSeo"
import { localText } from "@/domain/value-objects/LocalText"
import { CLIENTS } from "@/infrastructure/data/clients.data"

export function ClientsPage() {
  useSeo({
    title: "Clients",
    description:
      "Systems Lucas Pedro da Hora helped deliver for Vedacit, NSK, Maxion Wheels, Ajinomoto, Siemens Healthineers, HUB Brasil, Nubank and C6 Bank.",
    path: "/clients",
    image: "clients",
  })

  const { t, language } = useLanguage()

  return (
    <div className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          as="h1"
          title={t.clients.title}
          subtitle={t.clients.subtitle}
        />

        <p className="mb-8 max-w-2xl text-[13px] leading-relaxed text-(--muted)">
          {t.clients.note}
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CLIENTS.map((client) => (
            <div key={client.id}>
              <Card hover accentTop className="flex h-full flex-col p-5">
                <h2 className="mb-2 text-[15px] leading-snug font-semibold text-(--fg)">
                  {client.name}
                </h2>
                <p className="text-[13px] leading-relaxed text-(--muted)">
                  {localText(client.project, language)}
                </p>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
