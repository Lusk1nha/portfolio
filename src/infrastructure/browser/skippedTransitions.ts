/**
 * A page change interrupted by the next one skips its animation, and the
 * browser says so by rejecting `ready`. The router leaves that unhandled, which
 * would bring up the error screen over a page that is fine. A change that fails
 * also rejects `finished`, and that one is still heard.
 */
export function allowSkippedTransitions(page: Document = document) {
  // Not in every browser; there the router changes pages without animation.
  const start = page.startViewTransition?.bind(page)
  if (!start) return
  page.startViewTransition = (update) => {
    const transition = start(update)
    transition.ready.catch(() => {})
    return transition
  }
}
