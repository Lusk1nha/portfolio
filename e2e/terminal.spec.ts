import { test, expect } from "@playwright/test"

test.describe("interactive terminal", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    const terminal = page.locator('[placeholder="type a command..."]')
    await terminal.waitFor({ state: "visible", timeout: 10_000 })
  })

  test("shows initial welcome message", async ({ page }) => {
    await expect(page.getByText("$ whoami")).toBeVisible()
    await expect(page.getByText(/type 'help'/i)).toBeVisible()
  })

  test("help command lists available commands", async ({ page }) => {
    const input = page.locator('[placeholder="type a command..."]')
    const output = page.locator('[data-testid="terminal-output"]')
    await input.fill("help")
    await input.press("Enter")

    await expect(output).toContainText("about this person")
    await expect(output).toContainText("go to /projects")
    await expect(output).toContainText("contact information")
  })

  test("whoami command outputs developer info", async ({ page }) => {
    const input = page.locator('[placeholder="type a command..."]')
    const output = page.locator('[data-testid="terminal-output"]')
    await input.fill("clear")
    await input.press("Enter")
    await input.fill("whoami")
    await input.press("Enter")

    await expect(output.getByText("Lucas Pedro da Hora")).toBeVisible()
    await expect(output.getByText(/Full Stack/i)).toBeVisible()
  })

  test("clear command empties the terminal", async ({ page }) => {
    const input = page.locator('[placeholder="type a command..."]')
    const output = page.locator('[data-testid="terminal-output"]')
    // First add some output
    await input.fill("help")
    await input.press("Enter")
    await expect(output).toContainText("about this person")

    // Now clear
    await input.fill("clear")
    await input.press("Enter")

    // Welcome lines should be gone
    await expect(output.getByText(/type 'help'/i)).not.toBeVisible()
  })

  test("unknown command shows error message", async ({ page }) => {
    const input = page.locator('[placeholder="type a command..."]')
    await input.fill("notacommand")
    await input.press("Enter")

    await expect(
      page.getByText(/not found|unknown|command not found/i)
    ).toBeVisible()
  })

  test("history navigation with arrow keys", async ({ page }) => {
    const input = page.locator('[placeholder="type a command..."]')
    await input.fill("whoami")
    await input.press("Enter")

    await input.press("ArrowUp")
    await expect(input).toHaveValue("whoami")

    await input.press("ArrowDown")
    await expect(input).toHaveValue("")
  })
})

test("the status types itself and leaves who-am-i on screen", async ({
  page,
}) => {
  await page.goto("/")
  const output = page.getByTestId("terminal-output")
  await expect(output).toContainText("$ whoami")
  await expect(output).toContainText("$ deploy --status", {
    useInnerText: true,
  })
  await expect(output).toContainText("lucaspedro.dev — online", {
    useInnerText: true,
  })
})

test("with reduced motion the status is there at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await expect(page.getByTestId("terminal-output")).toContainText(
    "lucaspedro.dev — online",
    { timeout: 1000, useInnerText: true }
  )
})

test("the hero stands without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Lucas Pedro da Hora"
  )
  await expect(page.getByTestId("terminal-output")).toContainText("$ whoami")
  await expect(page.getByText("Siemens Healthineers").first()).toBeVisible()
  await context.close()
})

test("turning motion off is remembered and stops the typing", async ({
  page,
}) => {
  await page.goto("/")
  const toggle = page.getByRole("button", { name: /^motion:/ })
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-pressed", "false")
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off")
  await expect(toggle).toHaveAttribute("aria-pressed", "false")
})

test("typing the status never pushes who-am-i out of a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/pt")
  const output = page.getByTestId("terminal-output")
  await expect(page.getByTestId("terminal-typing")).toHaveCount(0)
  expect(await output.evaluate((el) => el.scrollTop)).toBe(0)
  await expect(output.getByText("$ whoami")).toBeInViewport()
})
