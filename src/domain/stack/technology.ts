/** "Node.js" becomes "nodejs", the form used in URLs and command flags. */
export function stackSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** "React.js" and "React" are one technology; "SharePoint (SPFx)" is SPFx. */
const techKey = (name: string) =>
  stackSlug((/\(([^)]+)\)/.exec(name)?.[1] ?? name).replace(/\.js$/i, ""))

/**
 * The one rule for "does this use that": the project filter, the stack page and
 * the case studies all answer with it.
 */
export function uses(stack: readonly string[], technology: string): boolean {
  const wanted = techKey(technology)
  return stack.some((name) => techKey(name) === wanted)
}
