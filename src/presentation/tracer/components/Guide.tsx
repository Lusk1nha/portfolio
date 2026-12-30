import { useEffect, useRef, useState } from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  FileIcon,
} from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { toolButton } from "@/presentation/tool/buttons"
import type { Dictionary } from "../i18n"
import { Dock } from "./Dock"
import { Tour } from "./Tour"

const isMac = () => /Mac/.test(navigator.platform)

/** `{private}` and `{tools}` become the keys of this computer. */
function Keys({ text }: { text: string }) {
  const keys: Record<string, string> = isMac()
    ? { "{private}": "⇧ ⌘ N", "{tools}": "⌥ ⌘ I" }
    : { "{private}": "Ctrl Shift N", "{tools}": "F12" }
  return text.split(/(\{\w+\})/).map((part, i) =>
    keys[part] ? (
      <kbd
        key={i}
        className="rounded border border-b-2 border-border bg-surface-2 px-1.5 text-xs whitespace-nowrap text-fg"
      >
        {keys[part]}
      </kbd>
    ) : (
      part
    )
  )
}

interface GuideProps {
  t: Dictionary
  marker: string
  copied: boolean
  onCopy: () => void
  onFile: () => void
  onLeave: () => void
}

/** Five steps in Chrome, made to stay open in a narrow window by the site. */
export function Guide(props: GuideProps) {
  const { t, marker, copied, onCopy, onFile, onLeave } = props
  const [step, setStep] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const { title, text, hint } = t.guide[step]
  const last = step === t.guide.length - 1

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [step])

  return (
    <section className="mx-auto flex h-[calc(100dvh-3.8125rem)] min-h-[34rem] max-w-5xl flex-col gap-3 px-3 pt-3 pb-28 sm:px-6 lg:min-h-[33rem] lg:py-4 max-lg:[@media(max-height:700px)]:min-h-[29rem] max-lg:[@media(max-height:700px)]:pb-20">
      <div className="flex flex-wrap items-center gap-3">
        <strong className="font-display text-5xl leading-none font-extrabold text-accent tabular-nums [text-shadow:0_0_32px_color-mix(in_srgb,var(--accent)_45%,transparent)] lg:text-7xl">
          {step + 1}
        </strong>
        <div className="min-w-0 flex-1" aria-live="polite">
          <h2
            ref={heading}
            tabIndex={-1}
            className="text-xl leading-tight font-extrabold outline-none! sm:text-2xl lg:text-3xl"
          >
            {title}
          </h2>
          <p className="text-[13px] leading-relaxed text-muted">
            <Keys text={text} />
          </p>
        </div>
        <button
          type="button"
          onClick={onCopy}
          title={t.copyMarker}
          className={toolButton(
            "ghost",
            cn(
              "min-w-0 border-dashed border-accent px-3 text-xs max-sm:w-full sm:text-[13px]",
              step === 3 && "bg-accent/10"
            )
          )}
        >
          <span className="truncate">{marker}</span>
          {copied ? (
            <CheckIcon
              size={16}
              aria-hidden
              className="shrink-0 text-success"
            />
          ) : (
            <CopyIcon size={16} aria-hidden className="shrink-0 text-accent" />
          )}
          <span className="sr-only" aria-live="polite">
            {copied ? t.toastCopied : t.copyMarker}
          </span>
        </button>
      </div>

      <ol className="grid grid-cols-5 gap-1.5">
        {t.guide.map((one, i) => (
          <li key={one.title}>
            <button
              type="button"
              aria-label={`${i + 1}. ${one.title}`}
              aria-current={i === step ? "step" : undefined}
              onClick={() => setStep(i)}
              className="grid h-6 w-full cursor-pointer items-center"
            >
              <span
                className={cn(
                  "h-1 rounded-full transition-colors",
                  i <= step ? "bg-accent" : "bg-border"
                )}
              />
            </button>
          </li>
        ))}
      </ol>

      <Tour
        t={t}
        step={step}
        marker={marker}
        tools={isMac() ? "⌥ ⌘ I" : "F12"}
      />

      <Dock hint={hint}>
        <button
          type="button"
          className={toolButton("secondary", "px-4 lg:order-last")}
          onClick={() => (step ? setStep(step - 1) : onLeave())}
        >
          <ArrowLeftIcon size={18} aria-hidden />
          {t.back}
        </button>
        <button
          type="button"
          className={toolButton("default", "min-w-0 flex-1 lg:min-w-64")}
          onClick={() => (last ? onFile() : setStep(step + 1))}
        >
          {last ? (
            <>
              <FileIcon size={18} aria-hidden />
              {t.choose}
            </>
          ) : (
            <>
              {t.next}
              <ArrowRightIcon size={18} aria-hidden />
            </>
          )}
        </button>
      </Dock>
    </section>
  )
}
