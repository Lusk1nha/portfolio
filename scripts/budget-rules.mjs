/** Scripts a prerendered page asks for before any interaction. */
export function initialScripts(html) {
  const found = html.matchAll(
    /<(?:script[^>]+src|link[^>]+rel="modulepreload"[^>]+href)="\/([^"]+\.js)"/g
  )
  return [...new Set([...found].map(([, file]) => file))]
}

/** Style sheets that hold the first paint back. */
export function initialStyles(html) {
  const found = html.matchAll(
    /<link[^>]+rel="stylesheet"[^>]+href="\/([^"]+\.css)"/g
  )
  return [...new Set([...found].map(([, file]) => file))]
}

/**
 * What a feature downloads when asked for: its own files, and the shared ones
 * they import that the page does not have yet. `read` gives a file's source.
 */
export function lazyFiles({ files, prefix, initial, read }) {
  const wanted = files.filter((file) => file.startsWith(`assets/${prefix}`))
  const found = new Set(wanted)
  for (const file of found) {
    if (!file.endsWith(".js")) continue
    const imports = read(file).matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)
    for (const [, name] of imports) {
      if (!initial.includes(`assets/${name}`)) found.add(`assets/${name}`)
    }
  }
  return [...found].sort()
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
