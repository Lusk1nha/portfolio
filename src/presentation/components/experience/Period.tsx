import { useLanguage } from "@/presentation/contexts/useLanguage"
import { formatMonth } from "@/presentation/utils/formatMonth"

export function Period({ start, end }: { start: string; end: string | null }) {
  const { t, language } = useLanguage()
  return (
    <>
      <time dateTime={start}>{formatMonth(start, language)}</time>
      {" – "}
      {end ? (
        <time dateTime={end}>{formatMonth(end, language)}</time>
      ) : (
        t.experience.present
      )}
    </>
  )
}
