import { expect, test, type Page } from "@playwright/test"

const stage = (page: Page) => page.locator("[data-status]")
const panel = (page: Page, engine: "typescript" | "wasm") =>
  page.locator(`div[data-engine=${engine}]`)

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

  expect(files.filter((url) => /\.wasm|worker|runner|sky/.test(url))).toEqual(
    []
  )
})

test("the home page leads to the collision", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Watch the collision" }).click()

  await expect(page).toHaveURL("/lab")
  await expect(button(page, "run")).toBeVisible()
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
  await button(page, "65,536").click()
  await expect(reading(page, "stars")).toHaveText("65,536")

  await button(page, "pause").click()
  await expect(stage(page)).toHaveAttribute("data-status", "paused")
})

test("the line between the two sides moves with the keyboard", async ({
  page,
}) => {
  await run(page)
  const line = page.getByRole("slider", {
    name: "Line between TypeScript and Rust",
  })
  await line.press("End")

  await expect(line).toHaveValue("100")
  await expect(stage(page)).toHaveCSS("--split", "100")
})

test("fills the whole screen when asked to", async ({ page }) => {
  await run(page)
  await button(page, "full screen").click()
  await expect(button(page, "leave full screen")).toBeVisible()

  const box = await stage(page).boundingBox()
  expect(box).toMatchObject({ x: 0, y: 0, width: page.viewportSize()!.width })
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
  await expect(reading(page, "stars")).toHaveText("16,384")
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
