import type { ReactNode } from "react"
import { ThemeProvider } from "@/presentation/contexts/ThemeContext"
import type { Language } from "@/domain/value-objects/Language"
import { LanguageProvider } from "@/presentation/contexts/LanguageContext"
import { ErrorBoundary } from "@/presentation/components/ui/ErrorBoundary/ErrorBoundary"

/** Shared by the browser entry and the prerenderer, which only swap the router. */
export default function App({
  language,
  children,
}: {
  language: Language
  children: ReactNode
}) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider language={language}>{children}</LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
