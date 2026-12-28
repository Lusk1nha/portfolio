import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { readDeviceSignals } from "@/infrastructure/browser/deviceSignals"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { immersivePack, loadImmersive } from "./immersivePack"
import { useEnterImmersive, useImmersiveOpen } from "./useImmersive"

/** Resting this long on the button is an intention; passing over it is not. */
const INTENTION = 150

/** The way into the immersive mode, and the mode itself while it is open. */
export function ImmersiveEntry() {
  const { t, language } = useLanguage()
  const [failed, setFailed] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const open = useImmersiveOpen()
  const enter = useEnterImmersive()
  const navigate = useNavigate()
  const pack = open ? immersivePack() : null

  const forget = () => window.clearTimeout(timer.current)
  useEffect(() => forget, [])

  function intend() {
    if (readDeviceSignals().saveData) return
    forget()
    timer.current = window.setTimeout(
      // Only a head start: a click tries again and says if it fails.
      () => loadImmersive(language).catch(() => {}),
      INTENTION
    )
  }

  return (
    <>
      <button
        type="button"
        className="mt-1 min-h-11 cursor-pointer text-left text-[13px] text-(--muted) hover:text-(--accent)"
        // Not on entering: the page may have moved under a hand that is still.
        onPointerMove={intend}
        onPointerLeave={forget}
        onFocus={intend}
        onBlur={forget}
        onClick={async () => setFailed(!(await enter()))}
      >
        <span className="text-(--accent)">[ ./run --immersive ]</span>{" "}
        {failed ? t.common.error : t.terminal.eggs.startx}
      </button>
      {pack && <pack.Dialog copy={pack.copy} onExit={() => navigate(-1)} />}
    </>
  )
}
