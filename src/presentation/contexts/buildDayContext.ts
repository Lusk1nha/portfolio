import { createContext } from "react"

/** The day the page was prerendered, as "YYYY-MM-DD". Absent in development. */
export const BuildDayContext = createContext<string | undefined>(undefined)
