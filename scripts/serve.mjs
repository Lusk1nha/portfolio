/**
 * Serves dist/ the way Vercel does: clean URLs, the headers of vercel.json
 * (CSP included), its redirects, and 404.html with a real 404 status. Used by the e2e tests.
 *
 *   node scripts/serve.mjs [port]
 */
import { createReadStream, readFileSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { dirname, extname, join, normalize } from "node:path"
import { fileURLToPath } from "node:url"
import { createGzip } from "node:zlib"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const dist = join(root, "dist")
const port = Number(process.argv[2] ?? 4319)
const { headers, redirects } = JSON.parse(
  readFileSync(join(root, "vercel.json"), "utf8")
)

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

/** Vercel compresses text on the way out; audits need the same weights. */
const COMPRESSIBLE = /^(text|application\/(xml|manifest\+json)|image\/svg)/

const isFile = (path) =>
  statSync(path, { throwIfNoEntry: false })?.isFile() ?? false

/** Where vercel.json sends a path; `:path*` stands for the rest of it. */
function redirected(path) {
  for (const { source, destination } of redirects) {
    const found = path.match(
      new RegExp(`^${source.replace("/:path*", "/(.+)")}$`)
    )
    if (found) return destination.replace(":path*", found[1])
  }
}

createServer((request, response) => {
  const { pathname, search } = new URL(request.url, "http://localhost")
  const path = normalize(pathname)
  const moved = redirected(path)
  if (moved) {
    response.writeHead(308, { Location: moved + search }).end()
    return
  }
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
  const type = TYPES[extname(served)] ?? "application/octet-stream"
  const gzip =
    COMPRESSIBLE.test(type) &&
    String(request.headers["accept-encoding"]).includes("gzip")

  response.setHeader("Content-Type", type)
  if (gzip) response.setHeader("Content-Encoding", "gzip")
  response.writeHead(file ? 200 : 404)
  const body = createReadStream(served)
  if (gzip) body.pipe(createGzip()).pipe(response)
  else body.pipe(response)
}).listen(port, () => console.log(`dist/ on http://localhost:${port}`))
