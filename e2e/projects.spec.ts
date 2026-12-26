import { test, expect } from "@playwright/test"

test("a project card opens its case study", async ({ page }) => {
  await page.goto("/projects")
  await page.getByRole("link", { name: "Baixou", exact: true }).click()

  await expect(page).toHaveURL("/projects/baixou")
  await expect(page).toHaveTitle(/^Baixou/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://lucaspedro.dev/projects/baixou"
  )
  for (const name of ["Problem", "What was built", "Result", "Architecture"]) {
    await expect(
      page.getByRole("heading", { level: 2, name: new RegExp(name) })
    ).toBeVisible()
  }
})

test("internal projects link to no repository", async ({ page }) => {
  await page.goto("/projects/workflow-platform")
  await expect(page.getByText(/this is an internal system/i)).toBeVisible()
  await expect(page.locator('main a[href*="github.com"]')).toHaveCount(0)
})

test("an unknown project shows the not found page", async ({ page }) => {
  await page.goto("/projects/nope")
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/
  )
})
