import { expect, test } from "@playwright/test"

// The pages carry the dates of their build, and are opened long after it. No
// text may depend on the clock in a way that breaks hydration.
const LATER = new Date()
LATER.setFullYear(LATER.getFullYear() + 2, 11, 15)

for (const path of [
  "/",
  "/zh",
  "/cv",
  "/pt/projects",
  "/limpa-log",
  "/rastro",
]) {
  test(`${path} opens cleanly two years after its build`, async ({ page }) => {
    const problems: string[] = []
    page.on("console", (message) => {
      if (/React error #4|hydrat/i.test(message.text()))
        problems.push(message.text())
    })
    page.on("pageerror", (error) => problems.push(error.message))
    await page.clock.setFixedTime(LATER)

    await page.goto(path, { waitUntil: "networkidle" })

    await expect(page.getByRole("heading").first()).toBeVisible()
    await expect(page.getByText("KERNEL PANIC")).toHaveCount(0)
    expect(problems).toEqual([])
  })
}
