import { useCatalog } from "@/presentation/hooks/useCatalog"
import {
  ChatsCircleIcon,
  GraduationCapIcon,
  type Icon,
  ListChecksIcon,
  MegaphoneIcon,
  StethoscopeIcon,
  TicketIcon,
} from "@phosphor-icons/react"
import { Link } from "react-router-dom"
import { buttonClass } from "@/presentation/components/ui/Button/buttonClass"
import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useSeo } from "@/presentation/hooks/useSeo"
import type { SystemKind } from "@/domain/entities/Client"

const KIND_ICONS: Record<SystemKind, Icon> = {
  learning: GraduationCapIcon,
  tickets: TicketIcon,
  checklist: ListChecksIcon,
  requests: StethoscopeIcon,
  crm: ChatsCircleIcon,
  landing: MegaphoneIcon,
}

export function ClientsPage() {
  const { t } = useLanguage()
  const { clients } = useCatalog()

  useSeo({
    ...t.seo.clients,
    path: "/clients",
    image: "clients",
  })

  return (
    <div className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          as="h1"
          title={t.clients.title}
          subtitle={t.clients.subtitle}
        />

        <p className="mb-8 max-w-2xl text-[15px] leading-relaxed text-(--muted)">
          {t.clients.note}
        </p>

        <ul className="border-t border-(--border)">
          {clients.map((client) => {
            const KindIcon = KIND_ICONS[client.kind]
            return (
              <li
                key={client.id}
                className="selectable grid items-center gap-x-6 gap-y-1 border-b border-(--border) px-3 py-5 md:grid-cols-2"
              >
                <h2 className="text-2xl leading-tight font-extrabold text-(--fg) sm:text-3xl">
                  {client.name}
                </h2>
                <p className="flex items-center gap-3 text-[14px] leading-relaxed text-(--muted)">
                  <KindIcon size={18} aria-hidden className="shrink-0" />
                  {client.project}
                </p>
              </li>
            )
          })}
        </ul>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/projects"
            className={buttonClass({ variant: "default", size: "lg" })}
          >
            {t.projects.view_all}
          </Link>
          <Link
            to="/contact"
            className={buttonClass({ variant: "outline", size: "lg" })}
          >
            {t.hero.cta_contact}
          </Link>
        </div>
      </div>
    </div>
  )
}
