import { Outlet, ScrollRestoration } from "react-router-dom"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { Header } from "../Header/Header"
import { Footer } from "../Footer/Footer"
import { StatusBar } from "../StatusBar/StatusBar"
import { PaletteHost } from "@/presentation/components/palette/PaletteHost"
import { RouteFocus } from "./RouteFocus"
import { SmoothScroll } from "@/presentation/motion/SmoothScroll"

export function AppLayout() {
  const { t } = useLanguage()

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ background: "var(--bg)", color: "var(--fg)" }}
    >
      <a
        href="#main"
        className="sr-only z-50 rounded-sm bg-(--accent) px-4 py-2 text-(--accent-fg) focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t.common.skip}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 pb-11 outline-none">
        <Outlet />
      </main>
      <StatusBar />
      <Footer />
      <SmoothScroll />
      <PaletteHost />
      <RouteFocus />
      {/* First loads all share the key "default": tell them apart by path. */}
      <ScrollRestoration
        getKey={({ key, pathname }) => (key === "default" ? pathname : key)}
      />
    </div>
  )
}
