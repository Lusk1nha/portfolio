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
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { useSeo } from "@/presentation/hooks/useSeo"
import { localText } from "@/domain/value-objects/LocalText"
import type { SystemKind } from "@/domain/entities/Client"
import { CLIENTS } from "@/infrastructure/data/clients.data"

const KIND_ICONS: Record<SystemKind, Icon> = {
  learning: GraduationCapIcon,
  tickets: TicketIcon,
  checklist: ListChecksIcon,
  requests: StethoscopeIcon,
  crm: ChatsCircleIcon,
  landing: MegaphoneIcon,
}

export function ClientsPage() {
  const { t, language } = useLanguage()

  useSeo({
    title: "Clients",
    localTitle: t.clients.title,
    description:
      "Systems Lucas Pedro da Hora helped deliver for Vedacit, NSK, Maxion Wheels, Ajinomoto, Siemens Healthineers, HUB Brasil, Nubank and C6 Bank.",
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

        <div className="overflow-hidden rounded-sm border border-(--border) bg-(--surface)">
          <div className="flex items-center gap-1.5 border-b border-(--border) bg-(--surface-2) px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-2 text-[13px] text-(--muted)">~/clients</span>
          </div>
          {/* The 1px gaps over the border colour draw the grid lines. */}
          <ul className="grid gap-px bg-(--border) md:grid-cols-2">
            {CLIENTS.map((client) => {
              const KindIcon = KIND_ICONS[client.kind]
              return (
                <li
                  key={client.id}
                  className="group flex items-start gap-4 bg-(--surface) p-5 transition-colors hover:bg-(--surface-2) sm:p-6"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-sm border border-(--border) bg-(--bg) text-(--accent) transition-colors group-hover:border-(--accent)">
                    <KindIcon size={22} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[16px] leading-snug font-semibold text-(--fg)">
                      {client.name}
                    </h2>
                    <p className="mt-1 text-[14px] leading-relaxed text-(--muted)">
                      {localText(client.project, language)}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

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
