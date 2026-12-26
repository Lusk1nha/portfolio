import type { ReactNode } from "react"
import type { Language } from "@/domain/value-objects/Language"

/** Five-pointed star of radius 1 around the origin. */
const STAR =
  "M0-1 .225-.309H.951L.363.118.588.809 0 .382-.588.809-.363.118-.951-.309H-.225Z"

const DRAWINGS: Record<Language, ReactNode> = {
  en: (
    <>
      <path fill="#fff" d="M0 0h18v12H0z" />
      <path
        stroke="#b22234"
        strokeWidth=".92"
        d="M0 .46h18M0 2.31h18M0 4.15h18M0 6h18M0 7.85h18M0 9.69h18M0 11.54h18"
      />
      <path fill="#3c3b6e" d="M0 0h8v6.46H0z" />
      <path
        stroke="#fff"
        strokeWidth=".8"
        strokeLinecap="round"
        strokeDasharray="0 1.6"
        d="M.8 1.1h6.6M1.6 2.5h5M.8 3.9h6.6M1.6 5.3h5"
      />
    </>
  ),
  pt: (
    <>
      <path fill="#009739" d="M0 0h18v12H0z" />
      <path fill="#fedd00" d="M9 1.2 16.4 6 9 10.8 1.6 6z" />
      <circle cx="9" cy="6" r="2.6" fill="#012169" />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth=".5"
        d="M6.5 5.5c1.9-.3 3.7.2 4.9 1.5"
      />
    </>
  ),
  es: (
    <>
      <path fill="#aa151b" d="M0 0h18v12H0z" />
      <path fill="#f1bf00" d="M0 3h18v6H0z" />
    </>
  ),
  fr: (
    <>
      <path fill="#fff" d="M0 0h18v12H0z" />
      <path fill="#002654" d="M0 0h6v12H0z" />
      <path fill="#ce1126" d="M12 0h6v12h-6z" />
    </>
  ),
  zh: (
    <>
      <path fill="#ee1c25" d="M0 0h18v12H0z" />
      <g fill="#ff0">
        <path d={STAR} transform="translate(3.2 3.2) scale(1.9)" />
        <path d={STAR} transform="translate(6.4 1.3) rotate(20) scale(.65)" />
        <path d={STAR} transform="translate(7.6 2.6) rotate(45) scale(.65)" />
        <path d={STAR} transform="translate(7.6 4.4) scale(.65)" />
        <path d={STAR} transform="translate(6.4 5.7) rotate(20) scale(.65)" />
      </g>
    </>
  ),
}

/**
 * Decorative: always next to the language's name. Drawn as SVG because Windows
 * has no flag emoji and shows two letters instead.
 */
export function Flag({
  language,
  className = "",
}: {
  language: Language
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 18 12"
      width="18"
      height="12"
      aria-hidden
      data-flag={language}
      className={`shrink-0 rounded-[2px] ring-1 ring-(--border) ${className}`}
    >
      {DRAWINGS[language]}
    </svg>
  )
}
