import { useState } from "react"
import { DownloadSimpleIcon } from "@phosphor-icons/react"
import type { Locale } from "@/infrastructure/content/types"
import { downloadCv } from "./downloadCv"

export function CvDownloadButton(props: Locale) {
  const { t } = props
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    setLoading(true)
    try {
      await downloadCv(props)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="selectable flex min-h-11 cursor-pointer items-center gap-1.5 rounded-sm border border-(--accent) px-3 text-[13px] text-(--accent) disabled:cursor-wait disabled:opacity-60"
    >
      <DownloadSimpleIcon size={13} aria-hidden />
      {loading ? t.cv.download_loading : t.cv.download}
    </button>
  )
}
