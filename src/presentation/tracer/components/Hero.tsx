import { useEffect, useState } from "react"
import { CopyIcon, FileIcon, LaptopIcon, PlayIcon } from "@phosphor-icons/react"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import { toolButton } from "@/presentation/tool/buttons"
import { BRIEFING_ID } from "@/presentation/tool/components/Briefing"
import { EXAMPLE_BASE64, EXAMPLE_MARKER } from "../example"
import { whole, type Dictionary } from "../i18n"
import { Scramble } from "./Scramble"
import { Stage } from "./Stage"

const VALUE =
  "truncate text-[clamp(12px,4.1vw,24px)] leading-relaxed font-semibold"

/** The random part is what makes it nobody else's. */
function Marker({ marker }: { marker: string | null }) {
  if (!marker) return <>&nbsp;</>
  const [name, host] = marker.split("@")
  const [before, letters] = name.split("-")
  return (
    <>
      {before}-<span className="text-accent">{letters}</span>@{host}
    </>
  )
}

/** Nothing can be recorded on a phone: it shows the disguise coming off. */
function Unmasking({ t }: { t: Dictionary }) {
  const animate = useMotionPolicy()?.animate ?? false
  const [bare, setBare] = useState(false)
  const open = bare || !animate

  useEffect(() => {
    if (!animate) return
    const timer = setTimeout(() => setBare(!bare), bare ? 3200 : 2200)
    return () => clearTimeout(timer)
  }, [animate, bare])

  return (
    <div aria-hidden>
      <p className="text-xs text-muted">{open ? t.demoBare : t.demoSent}</p>
      <p className={`${VALUE} ${open ? "text-accent" : "text-muted"}`}>
        <Scramble
          text={open ? EXAMPLE_MARKER : `${EXAMPLE_BASE64.slice(0, 27)}…`}
        />
      </p>
    </div>
  )
}

interface HeroProps {
  t: Dictionary
  marker: string | null
  onStart: () => void
  onFile: () => void
  onExample: () => void
  onTrust: () => void
  toast: (text: string) => void
}

export function Hero(props: HeroProps) {
  const { t, marker, onStart, onFile, onExample, onTrust, toast } = props
  const main = "shine col-span-2 shadow-none sm:order-last sm:ml-auto"
  const other = "min-w-0 border-border px-2 text-[13px] sm:px-4"

  /** To the computer, by whatever way this phone sends a link. */
  async function carry() {
    const url = window.location.origin + window.location.pathname
    if (navigator.share) {
      return navigator.share({ title: "rastro", url }).catch(() => undefined)
    }
    try {
      await navigator.clipboard.writeText(url)
      toast(t.toastLink)
    } catch {
      toast(t.toastNoCopy)
    }
  }

  return (
    <Stage>
      <div className="stagger">
        <h1 className="flat:text-3xl text-[clamp(2rem,9vw,2.6rem)] leading-[1.05] font-extrabold text-balance lg:text-[clamp(2.6rem,min(4.6vw,9vh),4.1rem)]">
          <span className="block">{t.title1}</span>
          <span className="glint block text-accent">{t.title2}</span>
        </h1>
        <p className="flat:mt-1.5 mt-3 max-w-[50ch] text-pretty lg:mt-5 lg:text-base">
          {whole(t.lead)}
        </p>

        <div className="horizon flat:mt-3 mt-5 max-w-2xl rounded-2xl border border-border bg-surface p-2.5 shadow-[0_28px_60px_-34px_#000]">
          <div className="flat:h-14 flex h-23 flex-col justify-center px-2.5 lg:h-28">
            <div className="touch:hidden">
              <p className="text-xs text-muted">{t.yours}</p>
              <p className={VALUE}>
                <Marker marker={marker} />
              </p>
            </div>
            <div className="desk:hidden">
              <Unmasking t={t} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              className={toolButton("default", `${main} touch:hidden`)}
              onClick={onStart}
            >
              <CopyIcon size={18} aria-hidden />
              {t.start}
            </button>
            <button
              type="button"
              className={toolButton("default", `${main} desk:hidden`)}
              onClick={onExample}
            >
              <PlayIcon size={16} aria-hidden />
              {t.example}
            </button>
            <button
              type="button"
              className={toolButton("ghost", other)}
              onClick={onFile}
            >
              <FileIcon size={18} aria-hidden />
              {t.file}
            </button>
            <button
              type="button"
              className={toolButton("ghost", `${other} touch:hidden`)}
              onClick={onExample}
            >
              <PlayIcon size={16} aria-hidden />
              {t.example}
            </button>
            <button
              type="button"
              className={toolButton("ghost", `${other} desk:hidden`)}
              onClick={() => void carry()}
            >
              <LaptopIcon size={18} aria-hidden />
              {t.carry}
            </button>
          </div>
        </div>

        <ol className="mt-4 grid max-w-2xl grid-cols-3 gap-2">
          {t.steps.map((step, i) => (
            <li
              key={step}
              className="border-t-2 border-border pt-2 text-[11px] leading-snug text-muted sm:text-xs"
            >
              <b className="block text-accent">{i + 1}</b>
              {step}
            </li>
          ))}
        </ol>

        <ul className="mt-1 flex flex-wrap items-center gap-x-4 text-xs text-muted">
          <li className="before:text-success before:content-['✓_']">
            {t.noSend}
          </li>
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
    </Stage>
  )
}
