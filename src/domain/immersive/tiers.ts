/** How much of the immersive mode a device gets; "0" is the drawn one. */
export type Tier = "0" | "C" | "B" | "A"

export interface ImmersiveSignals {
  readonly webgl2: boolean
  /** Asked for by the system or by this site: either one is enough. */
  readonly lessMotion: boolean
  readonly finePointer: boolean
  readonly wide: boolean
  /** In GB. Absent means unknown, which is not the same as little. */
  readonly memory?: number
  readonly saveData: boolean
  readonly network?: string
}

/** Why nothing but the drawing is possible, whatever the visitor wants. */
export type Gate = "less-motion" | "no-webgl2"

export function gateOf(signals: ImmersiveSignals): Gate | null {
  if (signals.lessMotion) return "less-motion"
  return signals.webgl2 ? null : "no-webgl2"
}

/** Where a session starts. It may come down from here, never up. */
export function chooseTier(signals: ImmersiveSignals): Tier {
  if (gateOf(signals)) return "0"
  const { memory = Infinity, finePointer, wide } = signals
  if (memory <= 2) return "C"
  return finePointer && wide && memory > 4 ? "A" : "B"
}

/** Whether to show the size of the download and ask first. */
export function asksFirst({ saveData, network }: ImmersiveSignals): boolean {
  return saveData || (network !== undefined && network !== "4g")
}
