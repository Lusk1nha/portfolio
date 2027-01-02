import { useContext, useSyncExternalStore } from "react"
import { fromCalendarDay } from "@/domain/value-objects/CalendarDay"
import { BuildDayContext } from "@/presentation/contexts/buildDayContext"

const subscribe = () => () => {}

/**
 * Today's date, safe to render in prerendered pages. While prerendering and
 * hydrating it is the day of the build, so the text matches the HTML; right
 * after, it is the visitor's own day. Never call `new Date()` during render.
 */
export function useToday(): Date {
  const buildDay = useContext(BuildDayContext)
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  return hydrated || !buildDay ? new Date() : fromCalendarDay(buildDay)
}
