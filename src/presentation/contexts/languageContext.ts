import { createContext } from "react"
import type { Locale } from "@/infrastructure/content/types"

export const LanguageContext = createContext<Locale | null>(null)
