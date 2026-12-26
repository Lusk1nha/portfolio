/**
 * Serves dist/ the way Vercel does: clean URLs, the headers of vercel.json
 * (CSP included) and 404.html with a real 404 status. Used by the e2e tests.
 *
 *   node scripts/serve.mjs [port]
 */
import { createReadStream, readFileSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { dirname, extname, join, normalize } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const dist = join(root, "dist")
const port = Number(process.argv[2] ?? 4319)
const { headers } = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"))

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".webmanifest": "application/manifest+json",
}

const isFile = (path) =>
  statSync(path, { throwIfNoEntry: false })?.isFile() ?? false

createServer((request, response) => {
  const path = normalize(new URL(request.url, "http://localhost").pathname)
  const file = [path, `${path}.html`, join(path, "index.html")]
    .map((candidate) => join(dist, candidate))
    .find(isFile)

  for (const rule of headers) {
    if (!new RegExp(`^${rule.source}$`).test(path)) continue
    for (const { key, value } of rule.headers) {
      // Would pin localhost to HTTPS.
      if (key !== "Strict-Transport-Security") response.setHeader(key, value)
    }
  }

  const served = file ?? join(dist, "404.html")
  response.setHeader(
    "Content-Type",
    TYPES[extname(served)] ?? "application/octet-stream"
  )
  response.writeHead(file ? 200 : 404)
  createReadStream(served).pipe(response)
}).listen(port, () => console.log(`dist/ on http://localhost:${port}`))
