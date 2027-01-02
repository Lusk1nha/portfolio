/**
 * A date with no time or zone, as "YYYY-MM-DD", so that the build server and
 * every visitor read the same year, month and day from it.
 */
export function toCalendarDay(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function fromCalendarDay(day: string): Date {
  const [year, month, date] = day.split("-").map(Number)
  return new Date(year, month - 1, date)
}
