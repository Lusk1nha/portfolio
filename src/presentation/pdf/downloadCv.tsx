import type { Locale } from "@/infrastructure/content/types"
import type { Language } from "@/domain/value-objects/Language"

const FILENAME: Record<Language, string> = {
  pt: "lucas-pedro-da-hora-curriculo.pdf",
  en: "lucas-pedro-da-hora-resume.pdf",
  es: "lucas-pedro-da-hora-curriculum.pdf",
  fr: "lucas-pedro-da-hora-cv.pdf",
  zh: "lucas-pedro-da-hora-resume-zh.pdf",
}

/** The PDF renderer weighs over 1 MB, so it only loads when asked for. */
export async function downloadCv({ language, t, content }: Locale) {
  const [{ pdf }, { CvDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./CvDocument"),
  ])
  const blob = await pdf(
    <CvDocument language={language} t={t} content={content} />
  ).toBlob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = FILENAME[language]
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
