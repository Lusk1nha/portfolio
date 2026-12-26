import { useState } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { ListIcon, XIcon } from "@phosphor-icons/react"
import { ThemeSwitcher } from "../../shared/ThemeSwitcher/ThemeSwitcher"
import { LanguageToggle } from "../../shared/LanguageToggle/LanguageToggle"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { useActiveSection } from "@/presentation/hooks/useActiveSection"

const NAV_ROUTES = [
  { key: "home", path: "/" },
  { key: "projects", path: "/projects" },
  { key: "experience", path: "/experience" },
  { key: "stack", path: "/stack" },
  { key: "clients", path: "/clients" },
  { key: "contact", path: "/contact" },
  { key: "cv", path: "/cv" },
] as const

export function Header() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const section = useActiveSection(pathname === "/")
  const [mobileOpen, setMobileOpen] = useState(false)

  /** On the home page the visible section wins; elsewhere, the current route. */
  function isActive({ key, path }: (typeof NAV_ROUTES)[number]) {
    if (pathname === "/") return key === (section ?? "home")
    return path !== "/" && pathname.startsWith(path)
  }

  const linkClass = (active: boolean) =>
    `rounded-sm transition-colors ${
      active
        ? "bg-(--accent)/10 text-(--accent)"
        : "text-(--muted) hover:bg-(--surface) hover:text-(--fg)"
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-(--border) bg-(--bg)/90 backdrop-blur-md">
      {/* Accent top strip */}
      <div className="h-0.5 w-full" style={{ background: "var(--accent)" }} />

      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo */}
        <NavLink
          to="/"
          className="flex items-center gap-1.5 text-[14px] font-bold"
        >
          <span aria-hidden className="text-(--accent)">
            ◈
          </span>
          <span className="text-(--fg)">lucas</span>
          <span className="text-(--muted)">/</span>
          <span className="text-(--accent)">portfolio</span>
        </NavLink>

        {/* Desktop nav */}
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_ROUTES.map((route) => (
            <NavLink
              key={route.key}
              to={route.path}
              end={route.path === "/"}
              className={`px-2.5 py-1.5 text-[13px] ${linkClass(isActive(route))}`}
            >
              {t.nav[route.key]}
            </NavLink>
          ))}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeSwitcher />
          <LanguageToggle />

          <button
            className="flex size-9 items-center justify-center rounded-sm border border-(--border) bg-(--surface) text-(--muted) lg:hidden"
            aria-label="Menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <XIcon size={16} /> : <ListIcon size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile nav: animates its grid row, `inert` keeps it out of tab order */}
      <nav
        id="mobile-nav"
        aria-label="Main"
        inert={!mobileOpen}
        className={`grid lg:hidden ${mobileOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"} drawer`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-1 border-t border-(--border) px-4 py-3">
            {NAV_ROUTES.map((route) => (
              <NavLink
                key={route.key}
                to={route.path}
                end={route.path === "/"}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-3 text-[14px] ${linkClass(isActive(route))}`}
              >
                {t.nav[route.key]}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>
    </header>
  )
}
