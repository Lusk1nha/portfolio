import type { ImmersiveSignals } from "@/domain/immersive/tiers"
import type { MotionPreference } from "@/domain/motion/policy"
import { readDeviceSignals } from "./deviceSignals"

/** Asks for a context and gives it right back: browsers allow only a few. */
function hasWebgl2(): boolean {
  const gl = document.createElement("canvas").getContext("webgl2")
  gl?.getExtension("WEBGL_lose_context")?.loseContext()
  return gl !== null
}

export function readImmersiveSignals(
  preference: MotionPreference
): ImmersiveSignals {
  const { reducedMotion, ...device } = readDeviceSignals()
  const { deviceMemory, connection } = navigator as {
    deviceMemory?: number
    connection?: { effectiveType?: string }
  }
  return {
    ...device,
    lessMotion: reducedMotion || preference === "off",
    webgl2: hasWebgl2(),
    memory: deviceMemory,
    network: connection?.effectiveType,
  }
}
