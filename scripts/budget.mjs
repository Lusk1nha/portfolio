/**
 * Fails the build when the JavaScript a page needs before its first paint grows
 * past its budget, or when a motion library reaches that set.
 *
 *   node scripts/budget.mjs [dist]
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { gzipSync } from "node:zlib"
import {
  initialScripts,
  initialStyles,
  lazyFiles,
  overBudget,
} from "./budget-rules.mjs"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.resolve(process.argv[2] ?? path.join(root, "dist"))
const budgets = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/budgets.json"), "utf-8")
)

const read = (file) => fs.readFileSync(path.join(dist, file))
const weigh = (files) =>
  files.reduce(
    (sum, file) => sum + gzipSync(read(file), { level: 9 }).length,
    0
  )
const failures = []

for (const [page, limit] of Object.entries(budgets.pages)) {
  const html = read(path.join(page, "index.html")).toString()
  const files = initialScripts(html)
  const bytes = weigh(files)
  console.log(`${page || "/"}: ${(bytes / 1000).toFixed(1)} KB of ${limit} KB`)

  const sources = files.map((file) => read(file).toString())
  failures.push(...overBudget({ page, bytes, limit, sources, budgets }))
}

const home = read("index.html").toString()
const styles = weigh(initialStyles(home))
console.log(`styles: ${(styles / 1000).toFixed(1)} KB of ${budgets.styles} KB`)
if (styles > budgets.styles * 1000) failures.push("styles are over budget")

for (const [prefix, limit] of Object.entries(budgets.lazy)) {
  const files = lazyFiles({
    files: fs
      .readdirSync(path.join(dist, "assets"))
      .filter((file) => /\.(js|css)$/.test(file))
      .map((file) => `assets/${file}`),
    prefix,
    initial: initialScripts(home),
    read: (file) => read(file).toString(),
  })
  const bytes = weigh(files)
  console.log(`${prefix}*: ${(bytes / 1000).toFixed(1)} KB of ${limit} KB`)
  if (bytes > limit * 1000) failures.push(`${prefix}* is over its budget`)
}

if (failures.length > 0) {
  console.error(failures.join("\n"))
  process.exit(1)
}
