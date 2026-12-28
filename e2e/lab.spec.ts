import { expect, test, type Page } from "@playwright/test"

const stage = (page: Page) => page.locator("[data-status]")
const panel = (page: Page, engine: "typescript" | "wasm") =>
  page.locator(`figure[data-engine=${engine}]`)

/** A value of the readings list, by its label. */
const reading = (page: Page, label: string) =>
  page.locator("dt", { hasText: label }).locator("+ dd")

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true })

async function run(page: Page) {
  await page.goto("/lab")
  await button(page, "run").click()
  await expect(stage(page)).toHaveAttribute("data-status", "running")
}

test("nothing of the simulation is downloaded before it is asked for", async ({
  page,
}) => {
  const files: string[] = []
  page.on("request", (request) => files.push(request.url()))
  await page.goto("/lab")
  await expect(button(page, "run")).toBeVisible()
  await page.waitForLoadState("networkidle")

  expect(files.filter((url) => /\.wasm|worker|runner/.test(url))).toEqual([])
})

test("runs both universes, each in a worker, on the same stars", async ({
  page,
}) => {
  await run(page)

  await expect(panel(page, "typescript")).toContainText(/\d+fps/)
  await expect(panel(page, "wasm")).toContainText(/\d+fps/)
  await expect(reading(page, "stars")).toHaveText(/\d,\d{3}/)
  await expect(reading(page, ".wasm size")).toHaveText(/^\d+ B$/)
  await expect(reading(page, "runs on")).toHaveText("worker")
  expect(page.workers()).toHaveLength(2)
})

test("takes the number of stars asked for, and pauses", async ({ page }) => {
  await run(page)
  await button(page, "2,048").click()
  await expect(reading(page, "stars")).toHaveText("2,048")

  await button(page, "pause").click()
  await expect(stage(page)).toHaveAttribute("data-status", "paused")
})

test("says so when Rust cannot load, and runs TypeScript alone", async ({
  page,
}) => {
  await page.route("**/*.wasm", (route) => route.fulfill({ status: 404 }))
  await run(page)

  await expect(panel(page, "wasm")).toContainText("could not start")
  await expect(panel(page, "typescript")).toContainText(/\d+fps/)
})

test("stays small on the main thread where there is no OffscreenCanvas", async ({
  page,
}) => {
  await page.addInitScript(() => {
    delete (HTMLCanvasElement.prototype as Partial<HTMLCanvasElement>)
      .transferControlToOffscreen
  })
  await run(page)

  await expect(reading(page, "runs on")).toHaveText("main thread")
  await expect(reading(page, "stars")).toHaveText("1,024")
})

test("with reduced motion it still waits, and runs when asked", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/lab")
  await expect(stage(page)).toHaveAttribute("data-status", "idle")

  await button(page, "run").click()
  await expect(stage(page)).toHaveAttribute("data-status", "running")
})

test("leaving the page ends the workers", async ({ page }) => {
  await run(page)

  await page.getByRole("link", { name: "projects" }).first().click()
  await expect.poll(() => page.workers().length).toBe(0)
})

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("the lab still says what the experiment is", async ({ page }) => {
    await page.goto("/pt/lab")

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Lab")
    await expect(
      page.getByRole("heading", { name: "Colisão de galáxias" })
    ).toBeVisible()
    await expect(page.getByRole("button", { name: "rodar" })).toHaveCount(0)
  })
})
