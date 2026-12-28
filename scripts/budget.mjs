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
import { initialScripts, overBudget } from "./budget-rules.mjs"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.resolve(process.argv[2] ?? path.join(root, "dist"))
const budgets = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/budgets.json"), "utf-8")
)

const read = (file) => fs.readFileSync(path.join(dist, file))
const failures = []

for (const [page, limit] of Object.entries(budgets.pages)) {
  const html = read(path.join(page, "index.html")).toString()
  const files = initialScripts(html)
  const bytes = files.reduce(
    (sum, file) => sum + gzipSync(read(file), { level: 9 }).length,
    0
  )
  console.log(`${page || "/"}: ${(bytes / 1000).toFixed(1)} KB of ${limit} KB`)

  const sources = files.map((file) => read(file).toString())
  failures.push(...overBudget({ page, bytes, limit, sources, budgets }))
}

if (failures.length > 0) {
  console.error(failures.join("\n"))
  process.exit(1)
}
