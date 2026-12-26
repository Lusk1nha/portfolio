import { test, expect } from "@playwright/test"

test("every page tells about the recording and links to privacy", async ({
  page,
}) => {
  await page.goto("/")
  const footer = page.getByRole("contentinfo")
  await expect(footer.getByText(/records visits/i)).toBeVisible()
  await footer.getByRole("link", { name: "Privacy" }).click()

  await expect(page).toHaveURL("/privacy")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Privacy")
  await expect(page.getByText(/_clck/)).toBeVisible()
})

test("the contact form is masked from session recording", async ({ page }) => {
  await page.goto("/contact")
  await expect(page.locator("form")).toHaveAttribute(
    "data-clarity-mask",
    "True"
  )
})
