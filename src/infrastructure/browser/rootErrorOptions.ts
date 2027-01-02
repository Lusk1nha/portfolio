/**
 * React fixes a recoverable error, such as a hydration mismatch, on its own.
 * Its default handler raises it as a window `error` event, which the
 * ErrorBoundary would turn into the crash screen over a working page.
 */
export const rootErrorOptions = {
  onRecoverableError(error: unknown) {
    console.warn(error)
  },
}
