import type { ReactNode } from "react"
import { BuildDayContext } from "@/presentation/contexts/buildDayContext"
import { ThemeProvider } from "@/presentation/contexts/ThemeContext"
import type { Locale } from "@/infrastructure/content/types"
import { LanguageProvider } from "@/presentation/contexts/LanguageContext"
import { ErrorBoundary } from "@/presentation/components/ui/ErrorBoundary/ErrorBoundary"

/** Shared by the browser entry and the prerenderer, which only swap the router. */
export default function App({
  locale,
  buildDay,
  children,
}: {
  locale: Locale
  buildDay?: string
  children: ReactNode
}) {
  return (
    <ErrorBoundary>
      <BuildDayContext value={buildDay}>
        <ThemeProvider>
          <LanguageProvider locale={locale}>{children}</LanguageProvider>
        </ThemeProvider>
      </BuildDayContext>
    </ErrorBoundary>
  )
}
