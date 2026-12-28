/** What the visitor chose with the toggle; "system" defers to the device. */
export type MotionPreference = "system" | "on" | "off"

export interface MotionSignals {
  readonly preference: MotionPreference
  readonly reducedMotion: boolean
  readonly saveData: boolean
  readonly finePointer: boolean
  readonly wide: boolean
}

export interface MotionPolicy {
  /** Typing, drawing and counting may play. */
  readonly animate: boolean
  /** The animation libraries may be downloaded. */
  readonly engine: boolean
  readonly smoothScroll: boolean
  /** The black hole behind the hero, moving or not. */
  readonly scenery: boolean
  /** Spotlight that follows the pointer. */
  readonly pointerEffects: boolean
}

export function resolveMotionPolicy({
  preference,
  reducedMotion,
  saveData,
  finePointer,
  wide,
}: MotionSignals): MotionPolicy {
  const animate =
    preference === "on" || (preference === "system" && !reducedMotion)
  const desktop = animate && !saveData && finePointer && wide

  return {
    animate,
    scenery: !saveData,
    engine: desktop,
    smoothScroll: desktop,
    pointerEffects: desktop,
  }
}
