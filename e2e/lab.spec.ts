import { expect, test, type Page } from "@playwright/test"

const canvas = (page: Page) => page.locator("canvas[data-status]")

/** A value of the readings list, by its label. */
const reading = (page: Page, label: string) =>
  page.locator("dt", { hasText: label }).locator("+ dd")

const requested = (page: Page) => {
  const files: string[] = []
  page.on("request", (request) => files.push(request.url()))
  return () => files.filter((url) => /\.wasm|worker|runner/.test(url))
}

test("nothing of the simulation is downloaded before it is asked for", async ({
  page,
}) => {
  const simulationFiles = requested(page)
  await page.goto("/lab")
  await expect(page.getByRole("button", { name: "run" })).toBeVisible()
  await page.waitForLoadState("networkidle")

  expect(simulationFiles()).toEqual([])
})

test("runs in a worker with the Rust engine and reports what it measures", async ({
  page,
}) => {
  await page.goto("/lab")
  await page.getByRole("button", { name: "run" }).click()

  await expect(canvas(page)).toHaveAttribute("data-status", "running")
  await expect(reading(page, "engine")).toHaveText("Rust · WASM")
  await expect(reading(page, ".wasm size")).toHaveText(/^\d+\.\d KB$/)
  await expect(reading(page, "one step")).toHaveText(/^\d+\.\d\d ms$/)
  await expect(reading(page, "runs on")).toHaveText("worker")
})

test("switches to TypeScript and pauses", async ({ page }) => {
  await page.goto("/lab")
  await page.getByRole("button", { name: "run" }).click()
  await page.getByRole("button", { name: "TypeScript" }).click()
  await expect(reading(page, "engine")).toHaveText("TypeScript")

  await page.getByRole("button", { name: "pause" }).click()
  await expect(canvas(page)).toHaveAttribute("data-status", "paused")
})

test("falls back to TypeScript when the module is missing", async ({
  page,
}) => {
  await page.route("**/*.wasm", (route) => route.fulfill({ status: 404 }))
  await page.goto("/lab")
  await page.getByRole("button", { name: "run" }).click()

  await expect(reading(page, "engine")).toHaveText("TypeScript")
  await expect(page.getByRole("button", { name: "Rust · WASM" })).toBeDisabled()
})

test("runs on the main thread where there is no OffscreenCanvas", async ({
  page,
}) => {
  await page.addInitScript(() => {
    delete (HTMLCanvasElement.prototype as Partial<HTMLCanvasElement>)
      .transferControlToOffscreen
  })
  await page.goto("/lab")
  await page.getByRole("button", { name: "run" }).click()

  await expect(reading(page, "runs on")).toHaveText("main thread")
  await expect(reading(page, "particles")).toHaveText("1600")
})

test("with reduced motion it still waits, and runs when asked", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/lab")
  await expect(canvas(page)).toHaveAttribute("data-status", "idle")

  await page.getByRole("button", { name: "run" }).click()
  await expect(canvas(page)).toHaveAttribute("data-status", "running")
})

test("leaving the page ends the worker", async ({ page }) => {
  await page.goto("/lab")
  await page.getByRole("button", { name: "run" }).click()
  await expect(canvas(page)).toHaveAttribute("data-status", "running")
  expect(page.workers()).toHaveLength(1)

  await page.getByRole("link", { name: "projects" }).first().click()
  await expect.poll(() => page.workers().length).toBe(0)
})

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("the lab still says what the experiment is", async ({ page }) => {
    await page.goto("/pt/lab")

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Lab")
    await expect(
      page.getByRole("heading", { name: "Partículas em Rust" })
    ).toBeVisible()
    await expect(page.getByRole("button", { name: "rodar" })).toHaveCount(0)
  })
})
