import { test, expect } from "@playwright/test"

test("the boot splash ends by itself and shows once per session", async ({
  page,
}) => {
  await page.goto("/")
  const boot = page.locator(".boot")
  await expect(boot).toBeHidden({ timeout: 5_000 })

  await page.reload()
  await expect(boot).toBeHidden({ timeout: 200 })
})

test("any key skips the boot splash", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" })
  await page.locator(".boot").waitFor({ state: "attached" })
  await page.keyboard.press("Escape")
  await expect(page.locator(".boot")).toBeHidden({ timeout: 700 })
})

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } })

  test("there is no boot splash", async ({ page }) => {
    await page.goto("/")
    await expect(page.locator(".boot")).toBeHidden({ timeout: 200 })
  })
})
