import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { CaretRightIcon, ListIcon, XIcon } from "@phosphor-icons/react"
import { ThemeSwitcher } from "../../shared/ThemeSwitcher/ThemeSwitcher"
import { LanguageToggle } from "../../shared/LanguageToggle/LanguageToggle"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import { useActiveSection } from "@/presentation/hooks/useActiveSection"

/** The logo already leads home, so home itself is not listed. */
const NAV_ROUTES = [
  { key: "projects", path: "/projects" },
  { key: "experience", path: "/experience" },
  { key: "stack", path: "/stack" },
  { key: "clients", path: "/clients" },
  { key: "contact", path: "/contact" },
  { key: "cv", path: "/cv" },
] as const

type NavRoute = (typeof NAV_ROUTES)[number]

export function Header() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const section = useActiveSection(pathname === "/")
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setMobileOpen(false)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [mobileOpen])

  /** On the home page the visible section is current; elsewhere, the route. */
  function current({ key, path }: NavRoute) {
    if (pathname === path) return "page"
    const active =
      pathname === "/" ? key === section : pathname.startsWith(`${path}/`)
    return active ? "true" : undefined
  }

  return (
    <header className="sticky top-0 z-40 border-b border-(--border) bg-(--bg)/90 px-4 backdrop-blur-md sm:px-6">
      <div aria-hidden className="scroll-progress" />

      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="group flex h-11 shrink-0 items-center gap-2 text-[15px] font-bold"
        >
          <span
            aria-hidden
            className="flex size-7 items-center justify-center rounded-sm bg-(--accent) text-(--accent-fg)"
          >
            ◈
          </span>
          <span>
            <span className="text-(--fg)">lucas</span>
            <span className="text-(--muted)">/</span>
            <span className="text-(--accent)">portfolio</span>
          </span>
        </Link>

        {/* Editor tabs: the current one sits on the header's bottom border */}
        <nav aria-label="Main" className="hidden h-full lg:flex">
          {NAV_ROUTES.map((route) => (
            <Link
              key={route.key}
              to={route.path}
              aria-current={current(route)}
              className="-mb-px flex items-center border-b-2 border-transparent px-3.5 text-[14px] text-(--muted) hover:text-(--fg) aria-[current]:border-(--accent) aria-[current]:bg-linear-to-t aria-[current]:from-(--accent)/10 aria-[current]:to-transparent aria-[current]:text-(--fg)"
            >
              {t.nav[route.key]}
            </Link>
          ))}
        </nav>

        {/* One control group instead of loose boxes */}
        <div className="flex h-10 shrink-0 items-stretch divide-x divide-(--border) rounded-sm border border-(--border) bg-(--surface) lg:*:nth-2:border-r-0">
          <ThemeSwitcher />
          <LanguageToggle />
          <button
            className="flex w-11 items-center justify-center text-(--fg) lg:hidden"
            aria-label="Menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <XIcon size={18} /> : <ListIcon size={18} />}
          </button>
        </div>
      </div>

      {/* Opens over the page. `inert` keeps the closed menu out of tab order. */}
      <nav
        id="mobile-nav"
        aria-label="Main"
        inert={!mobileOpen}
        className={`drawer absolute inset-x-0 top-full grid lg:hidden ${mobileOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className="border-b border-(--border) bg-(--bg) px-4 pb-4 shadow-2xl sm:px-6">
            {NAV_ROUTES.map((route) => (
              <Link
                key={route.key}
                to={route.path}
                aria-current={current(route)}
                onClick={() => setMobileOpen(false)}
                className="group flex h-13 items-center justify-between border-b border-(--border) text-[16px] text-(--fg) last:border-b-0 aria-[current]:text-(--accent)"
              >
                <span>
                  <span aria-hidden className="text-(--muted)">
                    ~/
                  </span>
                  {t.nav[route.key]}
                </span>
                <CaretRightIcon
                  size={14}
                  aria-hidden
                  className="text-(--muted) group-aria-[current]:text-(--accent)"
                />
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  )
}
