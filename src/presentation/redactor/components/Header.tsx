import {
  CaretDownIcon,
  DownloadIcon,
  LockKeyIcon,
  WifiSlashIcon,
} from "@phosphor-icons/react"
import {
  HTML_LANG,
  type Language,
  LANGUAGE_REGISTRY,
  LANGUAGES,
  localizedPath,
} from "@/domain/value-objects/Language"
import { cn } from "@/lib/utils"
import { Flag } from "@/presentation/components/ui/Flag/Flag"
import { Logo } from "@/presentation/components/ui/Logo/Logo"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/presentation/components/ui/shadcn/dropdown-menu"
import { ThemeSwitcher } from "@/presentation/components/shared/ThemeSwitcher/ThemeSwitcher"
import type { Dictionary } from "../i18n"

interface HeaderProps {
  t: Dictionary
  language: Language
  onLanguage: (language: Language) => void
  onTrust: () => void
  offline: boolean
  /** Absent when the browser cannot install, or already has. */
  onInstall?: () => void
}

export function Header(props: HeaderProps) {
  const { t, language, onLanguage, onTrust, offline, onInstall } = props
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
          / limpa-log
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
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`${t.language}: ${LANGUAGE_REGISTRY[language].name}`}
              className="flex min-w-11 cursor-pointer items-center gap-1.5 px-3 text-[13px] font-medium text-muted hover:text-fg"
            >
              <Flag language={language} className="max-[389px]:hidden" />
              {LANGUAGE_REGISTRY[language].short}
              <CaretDownIcon size={10} />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuRadioGroup
                value={language}
                onValueChange={(value) => onLanguage(value as Language)}
              >
                {LANGUAGES.map((code) => (
                  <DropdownMenuRadioItem
                    key={code}
                    value={code}
                    lang={HTML_LANG[code]}
                  >
                    <Flag language={code} />
                    {LANGUAGE_REGISTRY[code].name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
