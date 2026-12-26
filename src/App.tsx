import { useState, type ReactNode } from "react"
import { ThemeProvider } from "@/presentation/contexts/ThemeContext"
import { LanguageProvider } from "@/presentation/contexts/LanguageContext"
import {
  BootSequence,
  shouldShowBoot,
} from "@/presentation/components/ui/BootSequence/BootSequence"
import { ErrorBoundary } from "@/presentation/components/ui/ErrorBoundary/ErrorBoundary"
import { useHydrated } from "@/presentation/hooks/useHydrated"

/** Shared by the browser entry and the prerenderer, which only swap the router. */
export default function App({ children }: { children: ReactNode }) {
  const hydrated = useHydrated()
  const [bootDone, setBootDone] = useState(false)

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          {hydrated && !bootDone && shouldShowBoot() && (
            <BootSequence onDone={() => setBootDone(true)} />
          )}
          {children}
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
