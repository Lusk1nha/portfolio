import type { ReactNode } from "react"
import { ThemeProvider } from "@/presentation/contexts/ThemeContext"
import { LanguageProvider } from "@/presentation/contexts/LanguageContext"
import { ErrorBoundary } from "@/presentation/components/ui/ErrorBoundary/ErrorBoundary"

/** Shared by the browser entry and the prerenderer, which only swap the router. */
export default function App({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>{children}</LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
