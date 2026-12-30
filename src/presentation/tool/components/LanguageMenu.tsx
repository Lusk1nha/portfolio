import { useState } from "react"
import { CaretDownIcon } from "@phosphor-icons/react"
import {
  HTML_LANG,
  LANGUAGE_REGISTRY,
  LANGUAGES,
  type Language,
} from "@/domain/value-objects/Language"
import { Sheet } from "@/presentation/components/shared/Sheet/Sheet"
import { usePhone } from "@/presentation/components/shared/Sheet/usePhone"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/presentation/components/ui/shadcn/dropdown-menu"
import { Flag } from "@/presentation/components/ui/Flag/Flag"

const TRIGGER =
  "flex min-w-11 cursor-pointer items-center gap-1.5 px-3 text-[13px] font-medium whitespace-nowrap text-muted hover:text-fg"

interface LanguageMenuProps {
  language: Language
  title: string
  closeLabel: string
  onLanguage: (language: Language) => void
}

export function LanguageMenu(props: LanguageMenuProps) {
  const { language, title, closeLabel, onLanguage } = props
  const phone = usePhone()
  const [open, setOpen] = useState(false)
  const label = `${title}: ${LANGUAGE_REGISTRY[language].name}`
  const current = (
    <>
      <Flag language={language} className="max-[389px]:hidden" />
      {LANGUAGE_REGISTRY[language].short}
      <CaretDownIcon size={10} />
    </>
  )

  if (phone) {
    return (
      <>
        <button
          type="button"
          aria-label={label}
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className={TRIGGER}
        >
          {current}
        </button>
        {open && (
          <Sheet
            title={title}
            closeLabel={closeLabel}
            close={() => setOpen(false)}
          >
            {LANGUAGES.map((code) => (
              <button
                key={code}
                type="button"
                lang={HTML_LANG[code]}
                aria-current={code === language ? "true" : undefined}
                onClick={() => {
                  setOpen(false)
                  onLanguage(code)
                }}
                className="selectable flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-[13px] text-fg"
              >
                <Flag language={code} />
                {LANGUAGE_REGISTRY[code].name}
              </button>
            ))}
          </Sheet>
        )}
      </>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={label} className={TRIGGER}>
        {current}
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
  )
}
