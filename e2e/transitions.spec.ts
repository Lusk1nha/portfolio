import { expect, type Page, test } from "@playwright/test"

const panic = (page: Page) => page.getByText("KERNEL PANIC")

test("going back in the middle of a page change keeps the site up", async ({
  page,
}) => {
  const devtools = await page.context().newCDPSession(page)
  await devtools.send("Emulation.setCPUThrottlingRate", { rate: 4 })
  await page.goto("/")
  const link = page
    .getByRole("main")
    .locator('a[href="/projects/workflow-platform"]')
    .first()
  await link.scrollIntoViewIfNeeded()

  // From inside the page: a round trip to the test would arrive too late.
  await link.evaluate(
    (a: HTMLElement) =>
      new Promise<void>((done) => {
        const home = location.pathname
        const look = () => {
          if (location.pathname === home) return void setTimeout(look, 1)
          history.back()
          done()
        }
        a.click()
        look()
      })
  )
  await expect(page).toHaveURL("/")
  await page.waitForTimeout(1000)
  await expect(panic(page)).toHaveCount(0)
  await expect(link).toBeVisible()

  // And pages still change afterwards.
  await link.click()
  await expect(page).toHaveURL("/projects/workflow-platform")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
})

test("a page change that really fails still shows the error screen", async ({
  page,
}) => {
  await page.goto("/")
  await expect(page.getByRole("main")).toBeVisible()
  await page.waitForLoadState("networkidle")
  await page.evaluate(() => {
    document.startViewTransition(() => {
      throw new Error("broken on purpose")
    })
  })
  await expect(panic(page)).toBeVisible()
  await expect(page.getByText("broken on purpose")).toBeVisible()
})
