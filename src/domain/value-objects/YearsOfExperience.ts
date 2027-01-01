import type { Language } from "./Language"

const CAREER_START = new Date(2021, 8, 1)

export function getYearsOfExperience(now = new Date()): number {
  const years = now.getFullYear() - CAREER_START.getFullYear()
  const hasCompletedAnniversary =
    now.getMonth() > CAREER_START.getMonth() ||
    (now.getMonth() === CAREER_START.getMonth() &&
      now.getDate() >= CAREER_START.getDate())
  return hasCompletedAnniversary ? years : years - 1
}

const YEARS_LABELS: Record<Language, (n: number) => string> = {
  pt: (n) => `${n}+ anos`,
  en: (n) => `${n}+ years`,
  es: (n) => `${n}+ años`,
  fr: (n) => `${n}+ ans`,
  zh: (n) => `${n}+ 年`,
}

export function getYearsLabel(lang: Language, now?: Date): string {
  const years = getYearsOfExperience(now)
  return YEARS_LABELS[lang](years)
}
