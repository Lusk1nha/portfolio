import { useState } from "react"
import { DownloadSimpleIcon } from "@phosphor-icons/react"
import type { Language } from "@/domain/value-objects/Language"
import type { Translations } from "@/i18n/pt"

const FILENAME: Record<Language, string> = {
  pt: "lucas-pedro-da-hora-curriculo.pdf",
  en: "lucas-pedro-da-hora-resume.pdf",
  es: "lucas-pedro-da-hora-curriculum.pdf",
  fr: "lucas-pedro-da-hora-cv.pdf",
  zh: "lucas-pedro-da-hora-resume-zh.pdf",
}

interface CvDownloadButtonProps {
  language: Language
  t: Translations
}

/** The PDF renderer weighs over 1 MB, so it only loads when asked for. */
async function downloadPdf(language: Language, t: Translations) {
  const [{ pdf }, { CvDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./CvDocument"),
  ])
  const blob = await pdf(<CvDocument language={language} t={t} />).toBlob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = FILENAME[language]
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function CvDownloadButton({ language, t }: CvDownloadButtonProps) {
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    setLoading(true)
    try {
      await downloadPdf(language, t)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="flex items-center gap-1.5 rounded-sm border border-(--accent)/40 bg-(--accent)/8 px-3 py-1.5 text-[13px] text-(--accent) transition-all hover:border-(--accent)/70 hover:bg-(--accent)/15 disabled:cursor-wait disabled:opacity-60"
    >
      <DownloadSimpleIcon size={13} aria-hidden />
      {loading ? t.cv.download_loading : t.cv.download}
    </button>
  )
}
