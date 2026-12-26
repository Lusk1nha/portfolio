import { test, expect } from "@playwright/test"

test.describe("in Portuguese", () => {
  test.beforeEach(({ page }) =>
    page.addInitScript(() => localStorage.setItem("portfolio:language", "pt"))
  )

  test("the terminal speaks the visitor's language", async ({ page }) => {
    await page.goto("/")
    const output = page.getByTestId("terminal-output")
    await expect(output).toContainText("digite 'help'")

    const input = page.getByPlaceholder("digite um comando...")
    await input.fill("whoami")
    await input.press("Enter")
    await expect(output).toContainText("de experiência")
    await input.fill("nope")
    await input.press("Enter")
    await expect(output).toContainText("comando não encontrado")
  })

  test("tab titles and the skip link are translated", async ({ page }) => {
    await page.goto("/cv")
    await expect(page).toHaveTitle("Currículo · Lucas Pedro da Hora")
    await expect(page.locator('a[href="#main"]')).toHaveText(
      "Pular para o conteúdo"
    )
    await page.goto("/projects/baixou")
    await expect(page).toHaveTitle(/estudo de caso/)
  })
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

  test("the career chart is already painted", async ({ page }) => {
    await page.goto("/experience")
    await expect(page.getByText("Class Solutions · Intern")).toBeVisible()
  })
})
