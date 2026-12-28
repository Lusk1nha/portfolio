import { test, expect } from "@playwright/test"

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

const ROUTES = [
  "/",
  "/projects",
  "/projects/workflow-platform",
  "/projects/baixou",
  "/experience",
  "/stack",
  "/clients",
  "/contact",
  "/cv",
  "/lab",
  "/privacy",
  "/does-not-exist",
]

for (const route of ROUTES) {
  test(`${route} fits a 390px screen and has one h1`, async ({ page }) => {
    await page.goto(route)
    await expect(page.locator("main h1")).toHaveCount(1)
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth
    )
    expect(width).toBeLessThanOrEqual(390)
  })
}

test("the menu opens, navigates and closes", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: /menu/i }).click()
  await page.getByRole("banner").getByRole("link", { name: "projects" }).click()
  await expect(page).toHaveURL("/projects")
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Projects"
  )
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test("the top bar fits every phone, with the widest label", async ({
  page,
}) => {
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 640 })
    for (const path of ["/", "/zh"]) {
      await page.goto(path)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${path} at ${width}px`
      ).toBeLessThanOrEqual(width)
    }
  }
})

for (const [width, height] of [
  [390, 844],
  [940, 720],
  [1440, 900],
]) {
  test(`name, proof and every client are in the first screen at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto("/pt")
    const list = page.getByRole("list", { name: /sistemas/i })
    const bar = await page
      .getByRole("button", { name: /^movimento/ })
      .boundingBox()
    for (const link of await list.getByRole("link").all()) {
      const box = (await link.boundingBox())!
      expect(box.y + box.height).toBeLessThanOrEqual(bar!.y)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }
  })
}

test.describe("touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  for (const path of [
    "/pt",
    "/pt/projects",
    "/pt/projects/workflow-platform",
    "/pt/experience",
    "/pt/cv",
    "/pt/lab",
    "/pt/clients",
  ]) {
    test(`${path} has no target under 44px`, async ({ page }) => {
      await page.goto(path)
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("a, button, input, textarea")]
          .filter((element) => !element.closest(".sr-only"))
          .map((element) => ({ element, box: element.getBoundingClientRect() }))
          .filter(
            ({ box }) =>
              box.width > 1 &&
              box.height > 1 &&
              (box.width < 43.5 || box.height < 43.5)
          )
          .map(
            ({ element, box }) =>
              `${element.textContent || element.getAttribute("aria-label")} ${box.width}x${box.height}`
          )
      )
      expect(small).toEqual([])
    })
  }
})
