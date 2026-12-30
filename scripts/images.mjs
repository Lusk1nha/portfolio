/**
 * Generates every committed raster: Open Graph cards, favicons and the avatar.
 * Run `pnpm images` after changing a page title, a project or the photo.
 *
 * Cards are rendered with Playwright so they use the site's own font and look.
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "@playwright/test"
import sharp from "sharp"
import { createServer } from "vite"

const PHOTO = "src/assets/lucas-pedro.jpg"
const FONT =
  "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2"

const dataUri = (type, buffer) =>
  `data:${type};base64,${buffer.toString("base64")}`

// ─── Avatar ───────────────────────────────────────────────────────────────────

/** The lab's worlds as small round links; their whole pictures are heavy. */
async function buildWorlds() {
  for (const id of ["galaxies", "planet", "black-hole"]) {
    await sharp(`public/lab/${id}.webp`)
      .resize(192, 192, { fit: "cover" })
      .webp({ quality: 78 })
      .toFile(`public/lab/${id}-small.webp`)
  }
}

async function buildAvatar() {
  for (const size of [96, 192, 288]) {
    const image = sharp(PHOTO).resize(size, size)
    await image
      .clone()
      .avif({ quality: 60 })
      .toFile(`src/assets/avatar-${size}.avif`)
    await image
      .clone()
      .webp({ quality: 80 })
      .toFile(`src/assets/avatar-${size}.webp`)
  }
  fs.copyFileSync(PHOTO, "public/lucas-pedro.jpg")
}

// ─── Icons ────────────────────────────────────────────────────────────────────

/** An .ico file is a small directory followed by regular PNG payloads. */
function toIco(png, size) {
  const header = Buffer.alloc(22)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)
  header.writeUInt8(size, 6)
  header.writeUInt8(size, 7)
  header.writeUInt16LE(1, 10)
  header.writeUInt16LE(32, 12)
  header.writeUInt32LE(png.length, 14)
  header.writeUInt32LE(header.length, 18)
  return Buffer.concat([header, png])
}

/** The mark as SVG shapes, with the clock or its small-size dot. */
function mark({ colors, letters, cursor, clock, dot }, small) {
  const { cx, cy, r, strokeWidth, hands } = clock
  return [
    ...letters.map(
      (d) => `<path fill="${colors.letters}" fill-rule="evenodd" d="${d}"/>`
    ),
    `<path fill="${colors.accent}" d="${cursor}"/>`,
    small
      ? `<circle fill="${colors.accent}" cx="${dot.cx}" cy="${dot.cy}" r="${dot.r}"/>`
      : `<g fill="none" stroke="${colors.accent}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><circle cx="${cx}" cy="${cy}" r="${r}"/><path d="${hands}"/></g>`,
  ].join("")
}

const logoSvg = (brand) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${brand.viewBox}">${mark(brand)}</svg>\n`

/** The mark centred on a rounded square of the given side. */
function iconSvg(brand, side, small) {
  const x = 814 - side / 2
  const y = 804.5 - side / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${side} ${side}"><rect x="${x}" y="${y}" width="${side}" height="${side}" rx="${side * 0.2}" fill="${brand.colors.background}"/>${mark(brand, small)}</svg>\n`
}

async function buildIcons({ BRAND }) {
  const favicon = iconSvg(BRAND, 880, true)
  fs.writeFileSync("public/favicon.svg", favicon)
  fs.writeFileSync("public/logo.svg", logoSvg(BRAND))

  const render = (svg, size) => sharp(Buffer.from(svg)).resize(size, size)
  const large = iconSvg(BRAND, 1020)
  const icon = (size) => render(large, size)
  // Opaque and full-bleed: the platform applies its own mask.
  const padded = async (size, scale) => {
    const inner = Math.round(size * scale)
    return sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: BRAND.colors.background,
      },
    })
      .composite([{ input: await icon(inner).png().toBuffer() }])
      .png()
  }

  fs.writeFileSync(
    "public/favicon.ico",
    toIco(await render(favicon, 48).png().toBuffer(), 48)
  )
  await icon(192).png().toFile("public/icon-192.png")
  await icon(512).png().toFile("public/icon-512.png")
  await (await padded(180, 1)).toFile("public/apple-touch-icon.png")
  await (await padded(512, 0.86)).toFile("public/icon-maskable-512.png")
}

// ─── Open Graph cards ─────────────────────────────────────────────────────────

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")

function cardHtml(card, assets) {
  const chips = card.chips.map((c) => `<li>${escape(c)}</li>`).join("")
  return `<!doctype html><style>
    @font-face { font-family: Mono; src: url(${assets.font}); font-weight: 100 800 }
    * { box-sizing: border-box; margin: 0; padding: 0 }
    body { width: 1200px; height: 630px; padding: 44px; background: #0b0e14;
      color: #efe6da; font-family: Mono; position: relative; overflow: hidden }
    body::before { content: ""; position: absolute; inset: 0; opacity: .45;
      background-image: linear-gradient(#1f2a3a 1px, transparent 1px),
        linear-gradient(90deg, #1f2a3a 1px, transparent 1px);
      background-size: 48px 48px;
      mask-image: radial-gradient(ellipse 90% 90% at 80% 0, #000, transparent) }
    .strip { position: absolute; inset: 0 0 auto; height: 6px; background: #ff9f38 }
    .window { position: relative; height: 100%; display: flex; flex-direction: column;
      border: 1px solid #1f2a3a; border-radius: 10px; background: #0d121b; overflow: hidden }
    .bar { display: flex; align-items: center; gap: 12px; height: 56px; padding: 0 24px;
      border-bottom: 1px solid #1f2a3a; background: #111824; color: #8f9baa; font-size: 20px }
    .bar i { width: 14px; height: 14px; border-radius: 50% }
    .bar b { display: flex; align-items: center; gap: 14px; margin-left: auto; font-weight: 600; color: #efe6da }
    .bar b svg { height: 32px }
    .body { flex: 1; display: flex; flex-direction: column; justify-content: center;
      padding: 0 56px }
    .cmd { font-size: 24px; color: #8f9baa; margin-bottom: 22px }
    .cmd em { color: #ff9f38; font-style: normal }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 48px }
    h1 { font-size: ${card.title.length > 22 ? 58 : 68}px; line-height: 1.08;
      letter-spacing: -.035em; font-weight: 800 }
    .sub { margin-top: 18px; font-size: 30px; line-height: 1.35; font-weight: 500; color: #ff9f38 }
    img { width: 208px; height: 208px; border-radius: 50%; flex: none;
      border: 4px solid #ff9f38; outline: 8px solid #ff9f382e }
    ul { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 40px; list-style: none }
    li { padding: 8px 16px; border: 1px solid #ff9f3866; border-radius: 4px;
      background: #ff9f3814; font-size: 22px; color: #efe6da }
  </style><div class="strip"></div><div class="window">
    <div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i>
      <i style="background:#28c840"></i><span>lucas@portfolio</span><b>${assets.logo}lucaspedro.dev</b></div>
    <div class="body"><p class="cmd"><em>$</em> ${escape(card.command)}</p>
      <div class="row"><div><h1>${escape(card.title)}</h1>
        <p class="sub">${escape(card.subtitle)}</p></div>
        ${card.photo ? `<img src="${assets.photo}">` : ""}</div>
      <ul>${chips}</ul></div></div>`
}

/** Home card: the full mark next to the stacked name. */
function homeCardHtml({ SITE }, assets) {
  const chips = SITE.stack.map((c) => `<li>${escape(c)}</li>`).join("")
  return `${cardHtml({ title: "", subtitle: "", command: "", chips: [] }, assets).split('<div class="strip">')[0]}<style>
    .home { flex: 1; display: grid; grid-template-columns: 400px 1fr; align-items: center }
    .home > svg { height: 330px; justify-self: center }
    .home > div { padding-left: 52px; border-left: 1px solid #1f2a3a }
    .home h1 { font-size: 66px; line-height: 1.04 }
    .home em { color: #ff9f38; font-style: normal }
    .home .sub { margin-top: 24px; font-size: 28px; color: #8f9baa }
    .home ul { gap: 10px; margin-top: 26px; padding-right: 40px }
    .home li { padding: 6px 13px; font-size: 20px }
    .status { display: flex; justify-content: space-between; padding: 13px 24px;
      border-top: 1px solid #1f2a3a; background: #111824; color: #8f9baa; font-size: 18px }
  </style><div class="strip"></div><div class="window">
    <div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i>
      <i style="background:#28c840"></i><span>lucas@portfolio: ~/home</span></div>
    <div class="home">${assets.logo}<div>
      <h1>lucas pedro<br><em>da hora</em><br><em>.</em>dev</h1>
      <p class="sub">${escape(SITE.role)}</p><ul>${chips}</ul></div></div>
    <div class="status"><span>~/home</span><span>TypeScript · UTF-8 · LF</span></div></div>`
}

function pageCards({ SITE, SITE_TITLE }, { PROJECTS }, { content }) {
  const by = SITE_TITLE
  const stack = SITE.stack
  return [
    {
      file: "projects",
      command: "ls ~/projects",
      title: "Projects",
      subtitle: by,
      chips: ["Problem", "What was built", "Stack", "Result"],
    },
    {
      file: "experience",
      command: "git log --career",
      title: "Experience",
      subtitle: by,
      chips: ["Intern", "Junior", "Mid-Level", "Senior"],
    },
    {
      file: "stack",
      command: "cat package.json",
      title: "Stack",
      subtitle: by,
      chips: stack,
    },
    {
      file: "lab",
      command: "ls ~/lab",
      title: "Lab",
      subtitle: by,
      chips: ["Rust", "WebAssembly", "TypeScript", "Web Workers"],
    },
    {
      file: "tools",
      command: "ls ~/tools",
      title: "Tools",
      subtitle: by,
      chips: ["Runs in your browser", "No account", "No analytics"],
    },
    {
      file: "limpa-log",
      command: "limpa-log app.log",
      title: "limpa-log",
      subtitle: "Paste the log. The secrets stay here.",
      chips: ["Tokens", "Passwords", "CPF", "CNPJ", "E-mails"],
    },
    {
      file: "rastro",
      command: "rastro visit.har",
      title: "rastro",
      subtitle: "Type it into a site. See who got it.",
      chips: ["SHA-256", "MD5", "Base64", "Gzip", "URL"],
    },
    {
      file: "clients",
      command: "ls ~/clients",
      title: "Clients",
      subtitle: by,
      chips: ["E-learning", "Ticketing", "Checklists", "CRM", "Landing pages"],
    },
    {
      file: "contact",
      command: "send --message",
      title: "Contact",
      subtitle: by,
      chips: ["Email", "LinkedIn", "GitHub"],
    },
    {
      file: "cv",
      command: "cat resume.md",
      title: "Resume",
      subtitle: by,
      chips: stack,
      photo: true,
    },
    ...PROJECTS.map((project) => ({
      file: project.slug,
      command: `cd ~/projects/${project.slug}`,
      title: project.name,
      subtitle: content.projects[project.slug].tagline,
      chips: project.stack.slice(0, 5),
    })),
  ]
}

async function loadData() {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "error",
    optimizeDeps: { noDiscovery: true },
  })
  const load = (name) =>
    vite.ssrLoadModule(`/src/infrastructure/data/${name}.data.ts`)
  const data = {
    site: await load("site"),
    projects: await load("projects"),
    brand: await load("brand"),
    content: (await vite.ssrLoadModule("/src/infrastructure/content/en.ts"))
      .locale.content,
  }
  await vite.close()
  return data
}

async function buildCards({ site, projects, brand, content }) {
  const cards = [{ file: "home" }, ...pageCards(site, projects, { content })]

  const assets = {
    font: dataUri("font/woff2", fs.readFileSync(FONT)),
    photo: dataUri("image/jpeg", fs.readFileSync(PHOTO)),
    logo: logoSvg(brand.BRAND),
  }
  const browser = await chromium.launch({ channel: "chrome" })
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  fs.mkdirSync("public/og", { recursive: true })

  for (const card of cards) {
    await page.setContent(
      card.file === "home" ? homeCardHtml(site, assets) : cardHtml(card, assets)
    )
    await page.evaluate(() => document.fonts.ready)
    await sharp(await page.screenshot())
      .png({ palette: true, quality: 90, compressionLevel: 9 })
      .toFile(path.join("public/og", `${card.file}.png`))
  }
  await browser.close()
  console.log(`${cards.length} Open Graph cards`)
}

const data = await loadData()
await Promise.all([
  buildAvatar(),
  buildWorlds(),
  buildIcons(data.brand),
  buildCards(data),
])
