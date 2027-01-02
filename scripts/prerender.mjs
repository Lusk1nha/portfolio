import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import {
  HTML_LANG,
  localeModule,
  OG_LOCALE,
  render,
  renderTool,
  routes,
  toolRoutes,
  toCalendarDay,
} from "../dist-server/entry-server.js"

/** One day for the whole build, written on every page for hydration. */
const buildDay = toCalendarDay(new Date())

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*<!-- seo:end -->/
const template = fs.readFileSync("dist/index.html", "utf-8")

if (!SEO_BLOCK.test(template)) throw new Error("index.html lost its seo block")

const manifest = JSON.parse(
  fs.readFileSync("dist/.vite/manifest.json", "utf-8")
)

const assets = fs.readdirSync("dist/assets")
/** The heading and text fonts, both used above the fold. */
const fontFiles = [
  /^jetbrains-mono-latin-wght-normal.*\.woff2$/,
  /^archivo-display.*\.woff2$/,
].map((pattern) => {
  const file = assets.find((name) => pattern.test(name))
  if (!file) throw new Error(`No font matches ${pattern}`)
  return file
})

/** Preloads the text font and the page's chunks, found before any JS runs. */
function preloadTags(modules) {
  const files = new Set()
  const collect = (key) => {
    const chunk = manifest[key]
    if (!chunk || chunk.isEntry || files.has(chunk.file)) return
    files.add(chunk.file)
    chunk.imports?.forEach(collect)
  }
  modules.forEach(collect)
  // Vite already preloads the entry's own imports.
  for (const file of files) if (template.includes(file)) files.delete(file)

  return [
    ...fontFiles.map(
      (file) =>
        `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />`
    ),
    ...[...files].map(
      (file) => `<link rel="modulepreload" crossorigin href="/${file}" />`
    ),
  ].join("\n    ")
}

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
    ...seo.alternates.map(
      ({ hrefLang, href }) =>
        `<link rel="alternate" hreflang="${hrefLang}" href="${escape(href)}" />`
    ),
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", "Lucas Pedro da Hora"),
    meta("property", "og:locale", OG_LOCALE[seo.language]),
    ...Object.entries(OG_LOCALE)
      .filter(([language]) => language !== seo.language)
      .map(([, locale]) => meta("property", "og:locale:alternate", locale)),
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

/** Each URL lists every language version, itself included, as Google asks. */
function sitemapEntry({ canonical, alternates }) {
  const links = alternates.map(
    ({ hrefLang, href }) =>
      `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${href}"/>`
  )
  return `  <url>\n    <loc>${canonical}</loc>\n${links.join("\n")}\n  </url>`
}

/** Replacer functions keep `$` sequences in the content literal. */
function buildPage(appHtml, seo, modules, shell = template) {
  return shell
    .replace('<html lang="en">', `<html lang="${HTML_LANG[seo.language]}">`)
    .replace(
      SEO_BLOCK,
      () => `${seoTags(seo)}
    ${preloadTags(modules)}`
    )
    .replace(
      '<div id="root"></div>',
      () => `<div id="root" data-built="${buildDay}">${appHtml}</div>`
    )
}

/** The CSP allows inline scripts by hash; a stale hash would block them silently. */
function assertInlineScriptsAllowed(
  html,
  csp = fs.readFileSync("vercel.json", "utf-8"),
  where = "script-src in vercel.json"
) {
  for (const [, attrs, body] of html.matchAll(
    /<script([^>]*)>([\s\S]*?)<\/script>/g
  )) {
    if (attrs.includes("src=") || attrs.includes("ld+json")) continue
    const hash = createHash("sha256").update(body).digest("base64")
    if (!csp.includes(`'sha256-${hash}'`)) {
      throw new Error(`Add 'sha256-${hash}' to ${where}`)
    }
  }
}

function assertOgImageExists(seo) {
  const file = path.join("dist", new URL(seo.image).pathname)
  if (!fs.existsSync(file)) {
    throw new Error(`Missing ${file}. Run "pnpm images" and commit the result.`)
  }
}

const entries = []
for (const { url, modules } of routes) {
  const { html: appHtml, seo } = await render(url, buildDay)
  const html = buildPage(appHtml, seo, modules)
  assertInlineScriptsAllowed(html)
  assertOgImageExists(seo)

  const outDir = path.join("dist", url)
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, "index.html"), html)
  entries.push(sitemapEntry(seo))
}

console.log(`prerendered ${entries.length} pages`)

const tools = [...new Set(toolRoutes.map(({ tool }) => tool))]
/** The empty document of each tool, and the policy it carries. */
const shells = Object.fromEntries(
  tools.map((tool) => {
    const html = fs.readFileSync(`dist/${tool}.html`, "utf-8")
    const policy = html.match(/Content-Security-Policy" content="([^"]+)"/)
    if (!policy) throw new Error(`${tool}.html lost its policy`)
    return [tool, { html, policy: policy[1] }]
  })
)

/** One per language, all the same app: only the words and the start differ. */
function writeAppManifest({ tool, url }, seo) {
  const file = `/${tool}-${seo.language}.webmanifest`
  const { icons, theme_color, background_color } = JSON.parse(
    fs.readFileSync("dist/site.webmanifest", "utf-8")
  )
  fs.writeFileSync(
    path.join("dist", file),
    JSON.stringify({
      id: `/${tool}`,
      name: tool,
      short_name: tool,
      description: seo.description,
      lang: HTML_LANG[seo.language],
      start_url: url,
      scope: "/",
      display: "standalone",
      theme_color,
      background_color,
      icons,
    })
  )
  return file
}

const appFiles = []
for (const route of toolRoutes) {
  const { tool, url } = route
  const { html: appHtml, seo } = await renderTool(route)
  const manifestFile = writeAppManifest(route, seo)
  appFiles.push(url, manifestFile)
  const html = buildPage(appHtml, seo, [], shells[tool].html).replace(
    'href="/site.webmanifest"',
    `href="${manifestFile}"`
  )
  // The page is held to both policies: the site's header and its own.
  assertInlineScriptsAllowed(html)
  assertInlineScriptsAllowed(
    html,
    shells[tool].policy,
    "the policy.ts of the tools"
  )
  assertOgImageExists(seo)

  const outDir = path.join("dist", url)
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, "index.html"), html)
  entries.push(sitemapEntry(seo))
}
/** The files of the tools, and the version that changes when any of them does. */
function writeOfflineWorker() {
  const listed = JSON.parse(fs.readFileSync("dist/tools.files.json", "utf-8"))
  fs.rmSync("dist/tools.files.json")
  // Other alphabets are fetched when a text needs them.
  const wanted = listed.filter(
    (file) =>
      !file.endsWith(".woff2") || /latin-wght|archivo-display/.test(file)
  )
  const files = [
    ...appFiles,
    ...wanted.map((file) => `/${file}`),
    "/favicon.svg",
    "/favicon.ico",
    "/icon-192.png",
  ]
  const hash = createHash("sha256")
  for (const file of files) {
    const onDisk = toolRoutes.some(({ url }) => url === file)
      ? path.join(file, "index.html")
      : file
    hash.update(file).update(fs.readFileSync(path.join("dist", onDisk)))
  }
  const worker = fs
    .readFileSync("src/presentation/tool/offline/sw.js", "utf-8")
    .replace("/* files */ []", () => JSON.stringify(files))
    .replace('/* version */ "dev"', () =>
      JSON.stringify(hash.digest("hex").slice(0, 12))
    )
  fs.writeFileSync("dist/tools-sw.js", worker)
}
writeOfflineWorker()

// With clean URLs the empty shell would answer /rastro before the page.
for (const tool of tools) fs.rmSync(`dist/${tool}.html`)
console.log(`prerendered ${toolRoutes.length} tool pages`)

// Vercel serves 404.html, with a real 404 status, for any unknown path.
const notFound = await render("/404", buildDay)
fs.writeFileSync(
  "dist/404.html",
  buildPage(notFound.html, notFound.seo, [localeModule("en")])
)
console.log("prerendered 404.html")

fs.writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`
)
console.log(`sitemap.xml: ${entries.length} urls`)

fs.rmSync("dist/.vite", { recursive: true, force: true })
fs.rmSync("dist-server", { recursive: true, force: true })
