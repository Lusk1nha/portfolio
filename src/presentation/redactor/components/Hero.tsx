import { useRef, useState } from "react"
import {
  ClipboardTextIcon,
  FileIcon,
  PlayIcon,
  XIcon,
} from "@phosphor-icons/react"
import { Textarea } from "@/presentation/components/ui/shadcn/textarea"
import { toolButton } from "@/presentation/tool/buttons"
import { fill, type Dictionary } from "../i18n"
import { BRIEFING_ID } from "@/presentation/tool/components/Briefing"

interface HeroProps {
  t: Dictionary
  onText: (text: string, name: string) => void
  onFile: (file: File) => void
  onExample: () => void
  onTrust: () => void
  onNoClipboard: () => void
}

export function Hero(props: HeroProps) {
  const { t, onText, onFile, onExample, onTrust, onNoClipboard } = props
  const [text, setText] = useState("")
  const field = useRef<HTMLTextAreaElement>(null)
  const file = useRef<HTMLInputElement>(null)

  /** One main button: it pastes when the field is empty, cleans otherwise. */
  async function go() {
    if (text.trim()) return onText(text, "log.txt")
    try {
      onText(await navigator.clipboard.readText(), "log.txt")
    } catch {
      field.current?.focus()
      onNoClipboard()
    }
  }

  return (
    <div className="stagger flex min-w-0 flex-col lg:col-start-1 lg:row-start-1">
      <h1
        data-quiet
        className="text-[clamp(2rem,9vw,2.6rem)] leading-[1.05] font-extrabold text-balance lg:text-[clamp(3rem,5vw,4.4rem)]"
      >
        <span className="block">{t.title1}</span>
        <span className="glint block text-accent">{t.title2}</span>
      </h1>
      <p data-quiet className="mt-3 max-w-[44ch] lg:mt-5 lg:text-base">
        {t.lead}
      </p>

      <div className="horizon mt-5 max-w-2xl rounded-2xl border border-border bg-surface p-2.5 shadow-[0_28px_60px_-34px_#000] transition-[border-color,box-shadow] focus-within:border-accent focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_16%,transparent),0_28px_60px_-34px_#000]">
        <label htmlFor="log" className="sr-only">
          {t.inputLabel}
        </label>
        <Textarea
          id="log"
          ref={field}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void go()
          }}
          placeholder={t.placeholder}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          data-gramm="false"
          className="h-24 p-3 text-base leading-relaxed placeholder:text-[13px] sm:h-32"
        />
        {text && (
          <p className="flex items-center justify-between px-3 text-xs text-muted">
            <span>{fill(t.typed, { n: text.split("\n").length })}</span>
            <button
              type="button"
              onClick={() => {
                setText("")
                field.current?.focus()
              }}
              className="flex min-h-11 cursor-pointer items-center gap-1.5 hover:text-fg"
            >
              <XIcon size={14} aria-hidden />
              {t.clear}
            </button>
          </p>
        )}
        {/* One height for all: the main one wider, never taller. */}
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button
            type="button"
            className={toolButton(
              "default",
              "shine col-span-2 shadow-none hover:shadow-[0_6px_20px_-8px_var(--accent)] sm:order-last sm:ml-auto"
            )}
            onClick={() => void go()}
          >
            <ClipboardTextIcon size={18} aria-hidden />
            {text.trim() ? t.clean : t.paste}
          </button>
          <button
            type="button"
            className={toolButton(
              "ghost",
              "min-w-0 border-border px-2 text-[13px] sm:px-4"
            )}
            onClick={() => file.current?.click()}
          >
            <FileIcon size={18} aria-hidden />
            {t.file}
          </button>
          <button
            type="button"
            className={toolButton(
              "ghost",
              "min-w-0 border-border px-2 text-[13px] sm:px-4"
            )}
            onClick={onExample}
          >
            <PlayIcon size={16} aria-hidden />
            {t.example}
          </button>
        </div>
        <input
          ref={file}
          type="file"
          hidden
          accept=".log,.txt,.json,.har,.env,text/*"
          onChange={(e) => {
            const chosen = e.target.files?.[0]
            if (chosen) onFile(chosen)
            e.target.value = ""
          }}
        />
      </div>

      {/* The whole trip, so the way back is known before it is needed. */}
      <ol data-quiet className="mt-4 grid max-w-2xl grid-cols-3 gap-2">
        {t.steps.map((step, i) => (
          <li
            key={step}
            className="rise border-t-2 border-border pt-2 text-[11px] leading-snug text-muted sm:text-xs"
            style={{ animationDelay: `${200 + i * 120}ms` }}
          >
            <b className="block text-accent">{i + 1}</b>
            {step}
          </li>
        ))}
      </ol>

      <ul
        data-quiet
        className="mt-3 flex flex-wrap items-center gap-x-4 text-xs text-muted"
      >
        {[t.noSend, t.noSave].map((promise) => (
          <li
            key={promise}
            className="before:text-success before:content-['✓_']"
          >
            {promise}
          </li>
        ))}
        <li>
          <a
            href={`#${BRIEFING_ID}`}
            className="flex min-h-11 items-center text-accent underline underline-offset-4"
          >
            {t.aboutLink}
          </a>
        </li>
        <li>
          <button
            type="button"
            onClick={onTrust}
            className="min-h-11 cursor-pointer text-accent underline underline-offset-4"
          >
            {t.verify}
          </button>
        </li>
      </ul>
    </div>
  )
}
