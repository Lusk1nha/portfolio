/** The header, and the status bar with some air: see the scroll margins. */
const BARS = 61 + 56

/**
 * Shows a stage whole, clear of the bars, and moves the page only as much as
 * that takes. Where it does not fit, its top is what matters.
 *
 * Only here may the page glide. As a rule for the whole site it would glide on
 * the way back to a page too, and stop short when that page is still growing.
 */
export function bringIntoView(stage: HTMLElement, glide = false) {
  const fits = stage.offsetHeight <= window.innerHeight - BARS
  stage.scrollIntoView({
    block: fits ? "nearest" : "start",
    behavior: glide ? "smooth" : "auto",
  })
}
