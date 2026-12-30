import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { CaretRightIcon, ListIcon, XIcon } from "@phosphor-icons/react"
import { Logo } from "@/presentation/components/ui/Logo/Logo"
import { ThemeSwitcher } from "../../shared/ThemeSwitcher/ThemeSwitcher"
import { LanguageToggle } from "../../shared/LanguageToggle/LanguageToggle"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { localizedPath } from "@/domain/value-objects/Language"
import { useActiveSection } from "@/presentation/hooks/useActiveSection"
import { HoverMenu } from "./HoverMenu"
import { JOURNEY, MENU, pathOf, TOOLS } from "./menu"

export function Header() {
  const { t, language } = useLanguage()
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
  function current(id: (typeof MENU)[number]["id"]) {
    const path = pathOf(id)
    if (pathname === path) return "page"
    const active =
      pathname === "/" ? id === section : pathname.startsWith(`${path}/`)
    return active ? "true" : undefined
  }

  const inJourney = JOURNEY.some((id) => current(id))
  const close = () => setMobileOpen(false)

  const tab =
    "selectable flex h-11 items-center self-center rounded-sm px-2 text-[14px] whitespace-nowrap text-(--muted) xl:px-3.5"
  const row =
    "selectable flex min-h-12 items-center justify-between gap-3 rounded-sm px-2.5 py-1.5 text-[15px] text-(--fg)"
  const hint = "block text-[12px] text-(--muted)"

  const journeyLinks = (onClick?: () => void) =>
    JOURNEY.map((id) => (
      <Link
        key={id}
        to={pathOf(id)}
        aria-current={pathname === pathOf(id) ? "page" : undefined}
        onClick={onClick}
        className={row}
      >
        <span>
          {t.nav[id]}
          <span className={hint}>{t.menu.hints[id]}</span>
        </span>
        <CaretRightIcon size={14} aria-hidden className="shrink-0" />
      </Link>
    ))

  /* A plain link: the tool is another document and has to be loaded. */
  const toolLinks = TOOLS.map((tool) => (
    <a
      key={tool.path}
      href={localizedPath(language, tool.path)}
      className="selectable block rounded-sm border border-(--border) bg-(--bg) p-3 not-first:mt-2"
    >
      <span className="flex items-center justify-between gap-3 text-[15px] font-bold text-(--fg)">
        {tool.name}
        <span className="text-[12px] text-(--accent)">{t.menu.open} →</span>
      </span>
      <span className={hint}>{t.menu.hints[tool.id]}</span>
      <span aria-hidden className="mt-2 block text-[12px] text-(--muted)">
        {tool.field}
        <span className="line-through">{tool.value}</span> →{" "}
        <span className="font-bold text-(--accent)">
          {t.menu.samples[tool.id]}
        </span>
      </span>
    </a>
  ))

  return (
    <header className="chrome-header sticky top-0 z-40 border-b border-(--border) bg-(--bg)/90 px-4 backdrop-blur-md sm:px-6">
      <div aria-hidden className="scroll-progress" />

      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="group flex h-11 shrink-0 items-center gap-2.5 text-[15px] font-bold"
        >
          <Logo className="h-7 w-auto text-(--fg)" />
          <span>
            <span className="text-(--fg)">lucaspedro</span>
            <span className="text-(--accent) max-[389px]:hidden">.dev</span>
          </span>
        </Link>

        {/* Editor tabs: the current one sits on the header's bottom border */}
        <nav aria-label="Main" className="hidden h-full lg:flex lg:gap-1">
          {MENU.map(({ id, group }) => {
            const label = group === "journey" ? t.menu.journey : t.nav[id]
            const link = (
              <Link
                to={pathOf(id)}
                aria-current={
                  group === "journey"
                    ? inJourney
                      ? "true"
                      : undefined
                    : current(id)
                }
                className={tab}
              >
                {label}
              </Link>
            )
            if (!group) {
              return (
                <span key={id} className="flex">
                  {link}
                </span>
              )
            }
            return (
              <HoverMenu
                // A new page starts with the card closed.
                key={`${id}:${pathname}`}
                label={t.menu.submenu.replace("{name}", label)}
                trigger={link}
              >
                {group === "journey" ? (
                  journeyLinks()
                ) : (
                  <>
                    {toolLinks}
                    <Link to="/tools" className={`${row} mt-1 text-[13px]`}>
                      {t.menu.allTools}
                      <CaretRightIcon size={14} aria-hidden />
                    </Link>
                  </>
                )}
              </HoverMenu>
            )
          })}
        </nav>

        {/* One control group instead of loose boxes */}
        <div className="flex h-[2.875rem] shrink-0 items-stretch divide-x divide-(--border) rounded-sm border border-(--border) bg-(--surface) lg:*:nth-2:border-r-0">
          <ThemeSwitcher labels={t.theme} />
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
          <div className="max-h-[calc(100dvh-3.75rem)] overflow-y-auto border-b border-(--border) bg-(--bg) px-4 pb-4 shadow-2xl sm:px-6">
            {MENU.map(({ id, group }) => (
              <div
                key={id}
                className="border-b border-(--border) py-0.5 last:border-b-0"
              >
                {group === "journey" ? (
                  <>
                    <p className="px-2.5 pt-2 text-[12px] text-(--muted)">
                      ~/{t.menu.journey}
                    </p>
                    <div className="grid grid-cols-2 [&_span>span]:hidden">
                      {journeyLinks(close)}
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      to={pathOf(id)}
                      aria-current={current(id)}
                      onClick={close}
                      className={row}
                    >
                      {t.nav[id]}
                      <CaretRightIcon size={14} aria-hidden />
                    </Link>
                    {group === "tools" && (
                      <div className="pb-2">{toolLinks}</div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </nav>
    </header>
  )
}
