import { DownloadIcon, LockKeyIcon, WifiSlashIcon } from "@phosphor-icons/react"
import { type Language, localizedPath } from "@/domain/value-objects/Language"
import { cn } from "@/lib/utils"
import { Logo } from "@/presentation/components/ui/Logo/Logo"
import { LanguageMenu } from "./LanguageMenu"
import { ThemeSwitcher } from "@/presentation/components/shared/ThemeSwitcher/ThemeSwitcher"
import type { Shell } from "../i18n"

interface HeaderProps {
  /** The tool's name, as its address writes it. */
  name: string
  t: Shell
  language: Language
  onLanguage: (language: Language) => void
  onTrust: () => void
  offline: boolean
  /** Absent when the browser cannot install, or already has. */
  onInstall?: () => void
}

export function Header(props: HeaderProps) {
  const { name, t, language, onLanguage, onTrust, offline, onInstall } = props
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <a
          href={localizedPath(language, "/")}
          className="flex h-12 min-w-11 items-center gap-2.5 text-[15px] font-bold"
          title={t.home}
        >
          <Logo className="h-7 w-auto text-fg" />
          <span className="hidden sm:inline">
            lucaspedro<span className="text-accent">.dev</span>
          </span>
          <span className="sr-only sm:hidden">{t.home}</span>
        </a>
        <span
          className={cn(
            "mr-auto overflow-hidden text-[13px] whitespace-nowrap text-muted",
            onInstall && "max-[389px]:w-0"
          )}
        >
          / {name}
        </span>

        {onInstall && (
          <button
            type="button"
            onClick={onInstall}
            className="flex h-12 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-sm border border-accent px-3 text-xs text-accent hover:bg-accent/10"
          >
            <DownloadIcon size={16} aria-hidden />
            <span className="sr-only md:not-sr-only">{t.install}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onTrust}
          className="flex h-12 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-sm border border-border px-3 text-xs hover:border-success"
        >
          {offline ? (
            <WifiSlashIcon size={16} className="text-success" />
          ) : (
            <LockKeyIcon size={16} className="text-success" />
          )}
          <span className="sr-only md:not-sr-only">
            {offline ? t.offline : t.local}
          </span>
        </button>

        <div className="flex h-12 items-stretch divide-x divide-border rounded-sm border border-border bg-surface">
          <ThemeSwitcher labels={t.theme} />
          <LanguageMenu
            language={language}
            title={t.language}
            closeLabel={t.close}
            onLanguage={onLanguage}
          />
        </div>
      </div>
    </header>
  )
}
