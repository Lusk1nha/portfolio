/** The header, and the status bar with some air: see the scroll margins. */
const BARS = 61 + 56

/**
 * Shows a stage whole, clear of the bars, and moves the page only as much as
 * that takes. Where it does not fit, its top is what matters.
 */
export function bringIntoView(stage: HTMLElement) {
  const fits = stage.offsetHeight <= window.innerHeight - BARS
  stage.scrollIntoView({ block: fits ? "nearest" : "start" })
}
