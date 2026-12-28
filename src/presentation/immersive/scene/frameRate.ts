/** Counts frames over whole seconds, so that the number can be read. */
export function createFrameRate() {
  let since: number | null = null
  let frames = 0
  let fps = 0
  return {
    tick(now: number) {
      since ??= now
      const passed = now - since
      if (passed >= 1000) {
        fps = Math.round((frames * 1000) / passed)
        since = now
        frames = 0
      }
      frames++
    },
    read: () => fps,
  }
}
