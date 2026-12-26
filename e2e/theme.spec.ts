import { test, expect, type Page } from "@playwright/test"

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
