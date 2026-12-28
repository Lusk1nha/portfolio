import { test, expect, type Locator, type Page } from "@playwright/test"

const background = (page: Page) =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()
  )

test("new visitors get Ayu Dark", async ({ page }) => {
  await page.goto("/")
  await expect(
    page.getByRole("button", { name: "Switch theme: Ayu Dark" })
  ).toBeVisible()
  expect(await background(page)).toBe("#0b0e14")
})

for (const [theme, label, color] of [
  ["midnight", "Midnight", "#0d1117"],
  ["terminal", "Terminal", "#050505"],
]) {
  test(`a saved ${label} theme is kept`, async ({ page }) => {
    await page.addInitScript(
      (name) => localStorage.setItem("portfolio:theme", name),
      theme
    )
    await page.goto("/")
    await expect(
      page.getByRole("button", { name: `Switch theme: ${label}` })
    ).toBeVisible()
    expect(await background(page)).toBe(color)
  })
}

/** WCAG 2.2 AA for the boundary of a control against the page. */
const BOUNDARY = 3

const outlineContrast = (control: Locator) =>
  control.evaluate((element) => {
    const luminance = (color: string) => {
      const [r, g, b] = color.match(/\d+/g)!.map((value) => {
        const channel = Number(value) / 255
        return channel <= 0.03928
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const border = luminance(getComputedStyle(element).borderTopColor)
    const body = luminance(getComputedStyle(document.body).backgroundColor)
    return (Math.max(border, body) + 0.05) / (Math.min(border, body) + 0.05)
  })

for (const [path, role, name] of [
  ["/projects/baixou", "link", "View on GitHub"],
  ["/cv", "button", "Print / Save as PDF"],
] as const) {
  test(`on Dune, the outline of "${name}" stands out`, async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem("portfolio:theme", "dune")
    )
    await page.goto(path)

    const control = page.getByRole("main").getByRole(role, { name })
    // Buttons ease into their colours after the saved theme is applied.
    await expect
      .poll(() => outlineContrast(control))
      .toBeGreaterThanOrEqual(BOUNDARY)
  })
}
