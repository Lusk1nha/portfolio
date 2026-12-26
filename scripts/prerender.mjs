import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { render, routes, resolveSeo } from "../dist-server/entry-server.js"

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*<!-- seo:end -->/
const template = fs.readFileSync("dist/index.html", "utf-8")

if (!SEO_BLOCK.test(template)) throw new Error("index.html lost its seo block")

const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")

function seoTags(seo) {
  const meta = (attr, key, value) =>
    `<meta ${attr}="${key}" content="${escape(value)}" />`

  return [
    `<title>${escape(seo.title)}</title>`,
    meta("name", "description", seo.description),
    meta("name", "robots", seo.noindex ? "noindex" : "index, follow"),
    `<link rel="canonical" href="${escape(seo.canonical)}" />`,
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", "Lucas Pedro da Hora"),
    meta("property", "og:locale", "en_US"),
    meta("property", "og:url", seo.canonical),
    meta("property", "og:title", seo.title),
    meta("property", "og:description", seo.description),
    meta("property", "og:image", seo.image),
    meta("property", "og:image:width", "1200"),
    meta("property", "og:image:height", "630"),
    meta("property", "og:image:alt", seo.imageAlt),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", seo.title),
    meta("name", "twitter:description", seo.description),
    meta("name", "twitter:image", seo.image),
    meta("name", "twitter:image:alt", seo.imageAlt),
    `<script type="application/ld+json">${JSON.stringify(seo.jsonLd).replaceAll("<", "\\u003c")}</script>`,
  ].join("\n    ")
}

/** Replacer functions keep `$` sequences in the content literal. */
function buildPage(appHtml, seo) {
  return template
    .replace(SEO_BLOCK, () => seoTags(seo))
    .replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>`)
}

/** The CSP allows inline scripts by hash; a stale hash would block them silently. */
function assertInlineScriptsAllowed(html) {
  const csp = fs.readFileSync("vercel.json", "utf-8")
  for (const [, attrs, body] of html.matchAll(
    /<script([^>]*)>([\s\S]*?)<\/script>/g
  )) {
    if (attrs.includes("src=") || attrs.includes("ld+json")) continue
    const hash = createHash("sha256").update(body).digest("base64")
    if (!csp.includes(`'sha256-${hash}'`)) {
      throw new Error(`Add 'sha256-${hash}' to script-src in vercel.json`)
    }
  }
}

function assertOgImageExists(seo) {
  const file = path.join("dist", new URL(seo.image).pathname)
  if (!fs.existsSync(file)) {
    throw new Error(`Missing ${file}. Run "pnpm images" and commit the result.`)
  }
}

for (const url of routes) {
  const { html: appHtml, seo } = await render(url)
  const html = buildPage(appHtml, seo)
  assertInlineScriptsAllowed(html)
  assertOgImageExists(seo)

  const outDir = path.join("dist", url)
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, "index.html"), html)
  console.log(`prerendered ${url}`)
}

// Vercel serves 404.html, with a real 404 status, for any unknown path.
const notFound = await render("/404")
fs.writeFileSync("dist/404.html", buildPage(notFound.html, notFound.seo))
console.log("prerendered 404.html")

const urls = routes
  .map(
    (url) => `  <url><loc>${resolveSeo({ path: url }).canonical}</loc></url>`
  )
  .join("\n")
fs.writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
)
console.log(`sitemap.xml: ${routes.length} urls`)

fs.rmSync("dist-server", { recursive: true, force: true })
