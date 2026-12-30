import { createHash } from "node:crypto"
import { expect, test, type Page } from "@playwright/test"

/** Opens the tool, answering with the marker that this browser was given. */
async function open(page: Page, path = "/rastro") {
  await page.goto(path)
  await page.waitForFunction(() => !!localStorage.getItem("rastro:marker"))
  return (await page.evaluate(() => localStorage.getItem("rastro:marker")))!
}

const get = (url: string) => ({ request: { method: "GET", url } })
const har = (...entries: object[]) => ({
  name: "visit.har",
  mimeType: "application/json",
  buffer: Buffer.from(
    JSON.stringify({
      log: {
        pages: [{ id: "1", title: "https://www.shop.example/" }],
        entries,
      },
    })
  ),
})
const drop = (page: Page, file: ReturnType<typeof har>) =>
  page.locator('input[type="file"]').setInputFiles(file)

const heading = (page: Page) => page.getByRole("heading", { level: 2 }).first()

test("shows who received the marker, and what could not be read", async ({
  page,
}) => {
  const marker = await open(page)
  const hash = createHash("sha256").update(marker).digest("hex")
  await drop(
    page,
    har(
      get("https://www.shop.example/"),
      get(`https://ads.example/pixel?em=${hash}`),
      get("https://fonts.example/a.woff2"),
      {
        request: {
          method: "POST",
          url: "https://lost.example/",
          bodySize: 40,
        },
      }
    )
  )
  await expect(heading(page)).toContainText("got your")
  const main = page.locator("main")
  await expect(main).toContainText("ads.example")
  await expect(main).toContainText("I could not read 1 destination")
  await page.getByRole("button", { name: "As sent" }).click()
  await expect(main).toContainText(hash)
})

test("the marker outlives a reload, or an old recording would look clean", async ({
  page,
}) => {
  const marker = await open(page)
  await page.reload()
  expect(await open(page)).toBe(marker)
})

test("not even the site received it: normal, and nothing unread is hidden", async ({
  page,
}) => {
  const marker = await open(page)
  await drop(
    page,
    har(get("https://www.shop.example/"), {
      request: { method: "POST", url: "https://lost.example/", bodySize: 40 },
    })
  )
  const main = page.locator("main")
  await expect(main).toContainText(`check that you typed ${marker}`)
  await expect(main).toContainText("I could not read 1 destination")
})

test("explains a file that is not a recording", async ({ page }) => {
  await open(page)
  await drop(page, { ...har(), buffer: Buffer.from("hello") })
  await expect(page.getByRole("alert")).toContainText("not a recording")
})

test("nothing leaves the page, whatever is dropped on it", async ({ page }) => {
  // The tool fetches its own engine once, right after it opens.
  const engine = page.waitForEvent("requestfinished", (request) =>
    request.url().includes("workerTracer")
  )
  const marker = await open(page)
  await engine
  await page.waitForLoadState("networkidle")
  const sent: string[] = []
  page.on("request", (request) => sent.push(request.url()))
  await drop(page, har(get(`https://ads.example/?e=${marker}`)))
  await expect(heading(page)).toContainText("got your")
  expect(sent.filter((url) => /^https?:/.test(url))).toEqual([])
  expect(
    await page.evaluate(() =>
      fetch("/favicon.svg").then(
        () => "allowed",
        () => "blocked"
      )
    )
  ).toBe("blocked")
})

test("works again without a network", async ({ page, context }) => {
  await open(page)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.reload()
  await page
    .getByRole("button", { name: "See an example" })
    .filter({ visible: true })
    .click()
  await expect(heading(page)).toContainText("got your")
})

for (const path of ["/rastro", "/pt/rastro", "/fr/rastro", "/zh/rastro"]) {
  test(`${path} fits a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await open(page, path)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBe(320)
  })
}

test("the home page opens each tool", async ({ page }) => {
  for (const tool of ["limpa-log", "rastro"]) {
    await page.goto("/pt")
    await page
      .locator("#tools")
      .getByRole("link", { name: `Abrir o ${tool}` })
      .click()
    await expect(page).toHaveURL(`/pt/${tool}`)
  }
})
