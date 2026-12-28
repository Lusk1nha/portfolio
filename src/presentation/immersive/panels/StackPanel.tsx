import { GetStackGroups } from "@/application/use-cases/GetStackGroups"
import { StaticStackRepository } from "@/infrastructure/repositories/StaticStackRepository"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { Heading } from "./Heading"

const groups = new GetStackGroups(new StaticStackRepository()).execute()

export function StackPanel() {
  const { t } = useLanguage()
  return (
    <>
      <Heading command={t.stack.subtitle}>{t.stack.title}</Heading>
      <dl className="im-groups">
        {groups.map(({ group, items }) => (
          <div key={group}>
            <dt>{t.stack.groups[group]}</dt>
            <dd>{items.map(({ name }) => name).join(" · ")}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
