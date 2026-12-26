import { test, expect } from "@playwright/test"

test.describe("navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("portfolio:language", "en")
    })
  })

  test("loads the home page", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveURL("/")
    // Header logo is always present
    await expect(
      page.getByRole("link", { name: /lucas.*portfolio/i })
    ).toBeVisible()
  })

  test("navigates to projects page", async ({ page }) => {
    await page.goto("/")
    await page
      .getByRole("link", { name: /projects/i })
      .first()
      .click()
    await expect(page).toHaveURL("/projects")
  })

  test("navigates to experience page", async ({ page }) => {
    await page.goto("/")
    await page
      .getByRole("link", { name: /experience/i })
      .first()
      .click()
    await expect(page).toHaveURL("/experience")
  })

  test("navigates to stack page", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("link", { name: /stack/i }).first().click()
    await expect(page).toHaveURL("/stack")
  })

  test("navigates to contact page", async ({ page }) => {
    await page.goto("/")
    await page
      .getByRole("link", { name: /contact/i })
      .first()
      .click()
    await expect(page).toHaveURL("/contact")
  })

  test("shows 404 for unknown routes", async ({ page }) => {
    await page.goto("/does-not-exist")
    await expect(page).toHaveTitle(/not found/i)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  })

  test("highlights the home section in view", async ({ page }) => {
    await page.goto("/")
    const current = page
      .getByRole("banner")
      .getByRole("link", { name: "~/projects" })
    await expect(current).not.toHaveClass(/(^|\s)text-\(--accent\)/)
    await page.locator("#projects").evaluate((el) => el.scrollIntoView())
    await expect(current).toHaveClass(/(^|\s)text-\(--accent\)/)
  })

  test("can navigate back to home from any page", async ({ page }) => {
    await page.goto("/projects")
    await page.getByRole("link", { name: /lucas.*portfolio/i }).click()
    await expect(page).toHaveURL("/")
  })
})
