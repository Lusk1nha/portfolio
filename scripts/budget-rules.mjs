/** Scripts a prerendered page asks for before any interaction. */
export function initialScripts(html) {
  const found = html.matchAll(
    /<(?:script[^>]+src|link[^>]+rel="modulepreload"[^>]+href)="\/([^"]+\.js)"/g
  )
  return [...new Set([...found].map(([, file]) => file))]
}

export function overBudget({ page, bytes, limit, sources, budgets }) {
  const name = page || "/"
  const failures = []
  if (bytes > limit * 1000) failures.push(`${name} is over its budget`)
  for (const marker of budgets.forbiddenInInitial) {
    if (sources.some((source) => source.includes(marker))) {
      failures.push(`${name} loads "${marker}" before it is needed`)
    }
  }
  return failures
}
