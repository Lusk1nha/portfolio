import { SectionTitle } from "@/presentation/components/ui/SectionTitle/SectionTitle"
import { Tag } from "@/presentation/components/ui/Tag/Tag"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { StaticStackRepository } from "@/infrastructure/repositories/StaticStackRepository"
import { GetStackGroups } from "@/application/use-cases/GetStackGroups"
import { stackEvidence } from "@/domain/stack/evidence"
import { THIS_SITE } from "@/infrastructure/data/site.data"
import { useCatalog } from "@/presentation/hooks/useCatalog"

const getStackGroups = new GetStackGroups(new StaticStackRepository())

export function StackGrid({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage()
  const { projects, experiences } = useCatalog()
  const places = [
    ...projects,
    ...experiences.map((e) => ({ name: e.company, stack: e.stack })),
    THIS_SITE,
  ]
  const Heading = compact ? "h3" : "h2"
  const groups = getStackGroups.execute()
  const displayed = compact
    ? groups.filter((g) =>
        ["frontend", "backend", "architecture"].includes(g.group)
      )
    : groups

  return (
    <section aria-labelledby="stack-title" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          id="stack-title"
          as={compact ? "h2" : "h1"}
          title={t.stack.title}
          subtitle={t.stack.subtitle}
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map(({ group, items }) => (
            <div
              key={group}
              className="reveal overflow-hidden rounded-sm border border-(--border) bg-(--surface)"
            >
              <div className="h-0.5" style={{ background: "var(--accent)" }} />
              <div className="p-4">
                <Heading className="mb-3 text-[13px] font-semibold tracking-widest text-(--muted) uppercase">
                  {t.stack.groups[group]}
                </Heading>
                {compact ? (
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((item) => (
                      <Tag
                        key={item.id}
                        variant={item.featured ? "accent" : "default"}
                      >
                        {item.name}
                      </Tag>
                    ))}
                  </div>
                ) : (
                  <dl className="space-y-3">
                    {items.map((item) => (
                      <div key={item.id}>
                        <dt className="text-[14px] font-medium text-(--fg)">
                          {item.name}
                        </dt>
                        <dd className="text-[13px] text-(--muted)">
                          {stackEvidence(item.name, places).join(" · ")}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
