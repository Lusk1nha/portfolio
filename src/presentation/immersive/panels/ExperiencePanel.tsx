import { careerLog } from "@/domain/career/log"
import { Period } from "@/presentation/components/experience/Period"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { Heading } from "./Heading"

export function ExperiencePanel() {
  const { t } = useLanguage()
  const { experiences, interludes } = useCatalog()
  return (
    <>
      <Heading command={t.experience.subtitle}>{t.experience.title}</Heading>
      <ol className="im-log">
        {careerLog(experiences, interludes).map((entry) => {
          if (entry.kind === "promotion") return null
          const isRole = entry.kind === "role"
          const { startDate, endDate } = isRole ? entry.role : entry.interlude
          return (
            <li key={startDate}>
              <p className="im-note">
                <Period start={startDate} end={endDate} />
              </p>
              {isRole ? (
                <>
                  <h3>{entry.role.role}</h3>
                  <p className="im-accent">{entry.role.company}</p>
                  {entry.role.outcome && (
                    <p>
                      {entry.role.outcome.value} {entry.role.outcome.label}
                    </p>
                  )}
                </>
              ) : (
                <p>{entry.interlude.title}</p>
              )}
            </li>
          )
        })}
      </ol>
    </>
  )
}
