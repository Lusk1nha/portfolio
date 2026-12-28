import { expect, type Page, test } from "@playwright/test"

/** Writes down every place the page stops at, frame by frame. */
const watch = (page: Page) =>
  page.evaluate(() => {
    const places: number[] = []
    Object.assign(window, { places })
    const look = () => {
      const place = Math.round(window.scrollY)
      if (places.at(-1) !== place) places.push(place)
      requestAnimationFrame(look)
    }
    look()
  })
const seen = (page: Page) =>
  page.evaluate(() => (window as unknown as { places: number[] }).places)
const place = (page: Page) => page.evaluate(() => Math.round(window.scrollY))

test("Back is at the same place at once, however slow the machine", async ({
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
  const before = await place(page)
  expect(before).toBeGreaterThan(500)

  await link.click()
  await expect(page).toHaveURL("/projects/workflow-platform")
  await expect.poll(() => place(page)).toBe(0)
  await watch(page)
  await page.goBack()
  await expect.poll(() => place(page)).toBe(before)
  await page.waitForTimeout(500)
  // Straight there: gliding, it could be stopped on the way.
  expect((await seen(page)).filter((y) => y !== 0)).toEqual([before])
})

for (const still of [false, true]) {
  test(`the lab ${still ? "jumps" : "glides"} to its stage${still ? " with less motion" : ""}`, async ({
    page,
  }) => {
    if (still) await page.emulateMedia({ reducedMotion: "reduce" })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto("/lab")
    const other = page.locator('main a[href*="#"]').last()
    await expect(other).toBeVisible()
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight)
    )
    const from = await place(page)
    await watch(page)
    await other.evaluate((world: HTMLElement) => world.click())
    await expect.poll(() => place(page)).not.toBe(from)
    await page.waitForTimeout(900)
    const between = (await seen(page)).length - 2
    if (still) expect(between).toBe(0)
    else expect(between).toBeGreaterThan(0)
  })
}
