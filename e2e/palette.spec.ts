import { test, expect } from "@playwright/test"

test("the palette opens with the keyboard, navigates and closes", async ({
  page,
}) => {
  await page.goto("/")
  // Typed by the client: the page is hydrated once it shows up.
  await expect(page.getByTestId("terminal-output")).toContainText("$ deploy")
  await page.keyboard.press("Control+k")
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await page.keyboard.type("experience")
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL("/experience")
  await expect(dialog).toHaveCount(0)
  await expect(page.locator("#main")).toBeFocused()
})

test("Escape closes the palette and gives focus back", async ({ page }) => {
  await page.goto("/projects")
  const opener = page.getByRole("button", { name: /commands/ })
  await opener.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(opener).toBeFocused()
})

test("a project opens its case from the list", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/projects")
  await page.getByRole("link", { name: "Baixou", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Baixou")
  expect(errors).toEqual([])
})
