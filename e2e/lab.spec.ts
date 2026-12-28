import { expect, test, type Page } from "@playwright/test"

const article = (page: Page, experiment = "galaxies") =>
  page.locator(`article[aria-labelledby="${experiment}"]`)
const stage = (page: Page, experiment?: string) =>
  article(page, experiment).locator("[data-status]")
const panel = (
  page: Page,
  engine: "typescript" | "wasm",
  experiment?: string
) => article(page, experiment).locator(`div[data-engine=${engine}]`)

/** A value of the readings list, by its label. */
const reading = (page: Page, label: string, experiment?: string) =>
  article(page, experiment).locator("dt", { hasText: label }).locator("+ dd")

const button = (page: Page, name: string, experiment?: string) =>
  article(page, experiment).getByRole("button", { name, exact: true })

async function run(page: Page, experiment?: string) {
  await page.goto(experiment ? `/lab#${experiment}` : "/lab")
  await button(page, "run", experiment).click()
  await expect(stage(page, experiment)).toHaveAttribute(
    "data-status",
    "running",
    { timeout: 20_000 }
  )
}

test("nothing of the simulation is downloaded before it is asked for", async ({
  page,
}) => {
  const files: string[] = []
  page.on("request", (request) => files.push(request.url()))
  await page.goto("/lab")
  await expect(button(page, "run")).toBeVisible()
  await page.waitForLoadState("networkidle")

  expect(
    files.filter((url) => /\.wasm|worker|start|world|passage/.test(url))
  ).toEqual([])
})

test("the home page leads to the collision", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Watch the collision" }).click()

  await expect(page).toHaveURL("/lab")
  await expect(button(page, "run")).toBeVisible()
})

test("the black hole on the home page leads to the one in the lab", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Fall into this black hole" }).click()

  await expect(page).toHaveURL("/lab#black-hole")
  await expect(button(page, "run", "black-hole")).toBeVisible()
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

for (const { id, unit, smallest, action } of [
  {
    id: "planet",
    unit: "cells",
    smallest: "131,072",
    action: "throw a meteor",
  },
  {
    id: "black-hole",
    unit: "rays",
    smallest: "65,536",
    action: "throw a star",
  },
]) {
  test(`runs ${id} in both languages, and takes a tap`, async ({ page }) => {
    // CI has no graphics card: the first frames take seconds each.
    test.slow()
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.goto(`/lab#${id}`)
    await button(page, smallest, id).click()
    await button(page, "run", id).click()

    await expect(panel(page, "typescript", id)).toContainText(/\d+fps/, {
      timeout: 20_000,
    })
    await expect(panel(page, "wasm", id)).toContainText(/\d+fps/)
    await expect(reading(page, unit, id)).toHaveText(smallest)
    await stage(page, id).click({ position: { x: 200, y: 300 } })
    await button(page, action, id).click()
    await button(page, "restart", id).click()
    await expect(panel(page, "wasm", id)).toContainText(/\d+fps/, {
      timeout: 20_000,
    })

    // The others were not asked for.
    await expect(stage(page)).toHaveAttribute("data-status", "idle")
    expect(page.workers()).toHaveLength(2)
    expect(errors).toEqual([])
  })
}

const world = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Worlds of the lab" })
    .getByRole("link", {
      name,
    })

test("one world at a time, each at its own address", async ({ page }) => {
  await page.goto("/lab")
  await expect(article(page)).toBeVisible()
  await expect(article(page, "planet")).toBeHidden()

  await world(page, "A planet is born").click()
  await expect(page).toHaveURL("/lab#planet")
  await expect(article(page, "planet")).toBeVisible()
  await expect(article(page)).toBeHidden()
  await expect(world(page, "A planet is born")).toHaveAttribute(
    "aria-current",
    "true"
  )

  await page.goBack()
  await expect(article(page)).toBeVisible()
})

test("a running world hands over to the next one", async ({ page }) => {
  await run(page)
  await world(page, "A black hole up close").click()

  await expect(stage(page, "black-hole")).toHaveAttribute(
    "data-status",
    "running",
    { timeout: 20_000 }
  )
  await expect.poll(() => page.workers().length).toBe(2)
  await button(page, "dive in", "black-hole").click()
  await expect(stage(page, "black-hole")).toHaveAttribute(
    "data-status",
    "running"
  )
})

test("with reduced motion the worlds change at once", async ({ page }) => {
  const files: string[] = []
  page.on("request", (request) => files.push(request.url()))
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/lab")
  await world(page, "A planet is born").click()

  await expect(article(page, "planet")).toBeVisible()
  expect(files.filter((url) => /passage/.test(url))).toEqual([])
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
  const line = article(page).getByRole("slider", {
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
    for (const name of [
      "Colisão de galáxias",
      "Nasce um planeta",
      "Buraco negro de perto",
    ]) {
      await expect(page.getByRole("heading", { name })).toBeVisible()
    }
    await expect(page.getByRole("button", { name: "rodar" })).toHaveCount(0)
  })
})
