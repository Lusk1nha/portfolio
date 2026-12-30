import { test, expect, type Page } from "@playwright/test"

const PATHS = [
  "",
  "/projects",
  "/projects/baixou",
  "/experience",
  "/stack",
  "/clients",
  "/lab",
  "/contact",
  "/cv",
  "/privacy",
]

/** Hydration mismatches and CSP violations both end up in the console. */
function collectErrors(page: Page) {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    // Vercel's own scripts only exist on Vercel.
    if (message.type() === "error" && !/_vercel|404|MIME/.test(message.text()))
      errors.push(message.text())
  })
  return errors
}

for (const { code, lang, contact } of [
  { code: "pt", lang: "pt-BR", contact: "Contato" },
  { code: "es", lang: "es", contact: "Contacto" },
  { code: "fr", lang: "fr", contact: "Contact" },
  { code: "zh", lang: "zh-Hans", contact: "联系" },
]) {
  test(`/${code} pages are complete, indexable and fit a phone`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const errors = collectErrors(page)
    for (const path of PATHS) {
      const url = `/${code}${path}`
      const html = await (await request.get(url)).text()
      expect(html).toContain(`<html lang="${lang}">`)
      expect(html).toContain(
        `rel="canonical" href="https://lucaspedro.dev${url}"`
      )
      expect(html.match(/rel="alternate"/g)).toHaveLength(6)

      await page.goto(url)
      await expect(page.locator("html")).toHaveAttribute("lang", lang)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      )
      expect(overflow, url).toBeLessThanOrEqual(0)
    }
    await page.goto(`/${code}/contact`)
    await expect(page.getByRole("heading", { level: 1 })).toContainText(contact)
    expect(errors).toEqual([])
  })
}

test("links and metadata stay in the language", async ({ page }) => {
  await page.goto("/pt")
  await page.locator("main a[href='/pt/projects/baixou']").first().click()
  await expect(page).toHaveURL("/pt/projects/baixou")
  await expect(page).toHaveTitle("Baixou: estudo de caso · Lucas Pedro da Hora")
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    "https://lucaspedro.dev/pt/projects/baixou"
  )
  await expect(page.locator("link[hreflang=fr]")).toHaveAttribute(
    "href",
    "https://lucaspedro.dev/fr/projects/baixou"
  )
})

test("the switcher opens the same page and is remembered", async ({ page }) => {
  await page.goto("/cv")
  await page.getByRole("button", { name: /language: English/ }).click()
  await page.getByRole("link", { name: "Português" }).click()
  await expect(page).toHaveURL("/pt/cv")

  // A returning visitor opening an English URL
  await page.goto("/contact")
  await expect(page).toHaveURL("/pt/contact")

  await page.getByRole("button", { name: /language: Português/ }).click()
  await page.getByRole("link", { name: "English" }).click()
  await expect(page).toHaveURL("/contact")
  await page.goto("/")
  await expect(page).toHaveURL("/")
})

test("flags decorate the switcher and never name a language", async ({
  page,
}) => {
  await page.goto("/zh")
  const button = page.getByRole("button", {
    name: "中文, language: 简体中文",
  })
  await expect(button.locator("[data-flag=zh]")).toBeVisible()
  await button.click()

  for (const [code, name] of [
    ["pt", "PT Português"],
    ["en", "EN English"],
    ["es", "ES Español"],
    ["fr", "FR Français"],
    ["zh", "中文 简体中文"],
  ]) {
    const link = page.getByRole("link", { name, exact: true })
    await expect(link.locator(`[data-flag=${code}][aria-hidden]`)).toBeVisible()
  }
})

test("unknown pages answer 404 in the visitor's language", async ({ page }) => {
  const response = await page.goto("/pt/nope")
  expect(response?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Arquivo ou diretório inexistente"
  )
  await page.getByRole("link", { name: /voltar ao início/ }).click()
  await expect(page).toHaveURL("/pt")
})

test("Chinese pages keep the name and have their own 404", async ({ page }) => {
  await page.goto("/zh")
  await expect(page).toHaveTitle("Lucas Pedro da Hora — 高级全栈开发工程师")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Lucas Pedro da Hora"
  )
  const response = await page.goto("/zh/nope")
  expect(response?.status()).toBe(404)
  await expect(page).toHaveTitle("页面未找到 · Lucas Pedro da Hora")
})

test("the terminal speaks the page's language", async ({ page }) => {
  await page.goto("/pt")
  const output = page.getByTestId("terminal-output")
  await expect(output).toContainText("digite 'help'")
  const input = page.getByPlaceholder("digite um comando...")
  await input.fill("whoami")
  await input.press("Enter")
  await expect(output).toContainText("de experiência")
  await input.fill("cv")
  await input.press("Enter")
  await expect(page).toHaveURL("/pt/cv")
})

test("the sitemap lists every page in every language", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text()
  expect(xml.match(/<loc>/g)).toHaveLength(100)
  expect(xml.match(/<xhtml:link/g)).toHaveLength(600)
})

test("the email is never cut off on the contact page", async ({ page }) => {
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto("/contact")
    const cut = await page
      .getByText("lucaspedro517@gmail.com", { exact: true })
      .first()
      .evaluate((el) => el.scrollWidth > el.clientWidth)
    expect(cut, `${width}px`).toBe(false)
  }
})

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("the career history is already there", async ({ page }) => {
    await page.goto("/pt/experience")
    const log = page.getByRole("main").getByRole("listitem")
    await expect(log.filter({ hasText: "merge" }).first()).toContainText(
      "HUB Brasil"
    )
  })
})

for (const prefix of ["", "/pt", "/es", "/fr", "/zh"]) {
  test(`${prefix || "/en"} resume is a man page, not a markdown file`, async ({
    page,
  }) => {
    await page.goto(`${prefix}/cv`)
    await expect(page.getByRole("main")).toContainText("$ man lucas")
  })
}

test("English addresses with a prefix lead to the ones without", async ({
  page,
}) => {
  for (const [from, to] of [
    ["/en", "/"],
    ["/en/lab", "/lab"],
    ["/en/projects/workflow-platform", "/projects/workflow-platform"],
    ["/en/projects?stack=rust", "/projects?stack=rust"],
    ["/en/lab#planet", "/lab#planet"],
  ]) {
    const response = await page.goto(from)
    expect(response!.status(), from).toBe(200)
    await expect(page).toHaveURL(to)
  }
  // Only the prefix is dropped: what never existed still does not.
  expect((await page.goto("/en/nowhere"))!.status()).toBe(404)
})
