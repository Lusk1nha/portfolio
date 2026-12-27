import { useEffect, type ReactNode } from "react"
import { Command } from "cmdk"
import { useLocation, useNavigate } from "react-router-dom"
import {
  HTML_LANG,
  LANGUAGE_REGISTRY,
  LANGUAGES,
  localizedPath,
} from "@/domain/value-objects/Language"
import { SITE } from "@/infrastructure/data/site.data"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useTheme } from "@/presentation/contexts/useTheme"
import { useCatalog } from "@/presentation/hooks/useCatalog"
import { motionPreference } from "@/presentation/motion/motionPreference"
import { pauseScroll } from "@/presentation/motion/scrollControl"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import { downloadCv } from "@/presentation/pdf/downloadCv"
import { NAV_PAGES } from "@/presentation/router/pages"
import { rememberLanguage } from "@/presentation/utils/rememberLanguage"
import { paletteStore } from "./paletteStore"

function Item({ label, run }: { label: string; run: () => void }) {
  return (
    <Command.Item
      value={label}
      onSelect={() => {
        paletteStore.set(false)
        run()
      }}
      className="selectable flex min-h-11 cursor-pointer items-center rounded-sm px-3 text-[14px] text-(--fg)"
    >
      {label}
    </Command.Item>
  )
}

function Group({
  heading,
  children,
}: {
  heading: string
  children: ReactNode
}) {
  return (
    <Command.Group
      heading={heading}
      className="p-1 text-[13px] text-(--muted) [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2"
    >
      {children}
    </Command.Group>
  )
}

export default function CommandPalette() {
  const locale = useLanguage()
  const { t, language } = locale
  const { projects } = useCatalog()
  const { themes, setTheme } = useTheme()
  const animate = useMotionPolicy()?.animate ?? true
  const navigate = useNavigate()
  const { pathname, search } = useLocation()

  // The page stays put behind the dialog, and focus goes back where it was.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const resume = pauseScroll()
    return () => {
      resume()
      window.setTimeout(() => opener?.isConnected && opener.focus())
    }
  }, [])

  return (
    <Command.Dialog
      open
      onOpenChange={paletteStore.set}
      label={t.palette.label}
      overlayClassName="fixed inset-0 z-50 bg-black/60"
      contentClassName="palette fixed top-[12vh] left-1/2 z-50 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-md border border-(--border) bg-(--surface) font-mono shadow-2xl"
    >
      <Command.Input
        placeholder={t.palette.placeholder}
        className="h-12 w-full border-b border-(--border) bg-transparent px-4 text-[16px] text-(--fg) placeholder:text-(--muted)"
      />
      <Command.List className="max-h-[55vh] overflow-y-auto">
        <Command.Empty className="p-4 text-[14px] text-(--muted)">
          {t.palette.empty}
        </Command.Empty>

        <Group heading={t.palette.pages}>
          <Item label={t.nav.home} run={() => navigate("/")} />
          {NAV_PAGES.map(({ id, path }) => (
            <Item key={id} label={t.nav[id]} run={() => navigate(path)} />
          ))}
        </Group>

        <Group heading={t.palette.actions}>
          <Item
            label={t.palette.copy_email}
            run={() => void navigator.clipboard?.writeText(SITE.email)}
          />
          <Item
            label={t.palette.download_cv}
            run={() => void downloadCv(locale)}
          />
          <Item
            label={`${t.status.motion}: ${animate ? t.status.off : t.status.on}`}
            run={() => motionPreference.set(animate ? "off" : "on")}
          />
        </Group>

        <Group heading={t.palette.projects}>
          {projects.map(({ slug, name }) => (
            <Item
              key={slug}
              label={name}
              run={() => navigate(`/projects/${slug}`)}
            />
          ))}
        </Group>

        <Group heading={t.palette.themes}>
          {themes
            .filter((theme) => theme.signature)
            .map((theme) => (
              <Item
                key={theme.name}
                label={theme.label}
                run={() => setTheme(theme.name)}
              />
            ))}
        </Group>

        <Group heading={t.palette.languages}>
          {LANGUAGES.filter((code) => code !== language).map((code) => (
            <Item
              key={code}
              label={LANGUAGE_REGISTRY[code].name}
              run={() => {
                rememberLanguage(code)
                // Each language is its own prerendered page.
                document.documentElement.lang = HTML_LANG[code]
                window.location.assign(localizedPath(code, pathname) + search)
              }}
            />
          ))}
        </Group>
      </Command.List>
    </Command.Dialog>
  )
}
