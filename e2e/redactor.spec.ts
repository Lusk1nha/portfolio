import { readFile } from "node:fs/promises"
import { test, expect, type Page } from "@playwright/test"

/** Invented, and unlike anything the page itself contains. */
const SECRET = "Zq7-canary-9f3k2"
const LOG = `2026-03-14 login user=canary.person@exemplo.com
password=${SECRET}
cpf=529.982.247-25`

const result = (page: Page) =>
  page.getByRole("heading", { name: /secrets? removed|No known secrets/ })

async function paste(page: Page, text: string) {
  await page.getByLabel("Your log").fill(text)
  await page.getByRole("button", { name: "Clean", exact: true }).click()
}

function problems(page: Page) {
  const found: string[] = []
  page.on("pageerror", (error) => found.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") found.push(message.text())
  })
  return found
}

test("cleans a pasted log under the strict policy", async ({ page }) => {
  const errors = problems(page)
  await page.goto("/limpa-log")
  await paste(page, LOG)
  await expect(result(page)).toContainText("secrets removed")
  await expect(page.getByText("[EMAIL_1]").first()).toBeVisible()
  await expect(page.locator("main")).not.toContainText(SECRET.slice(0, 10))
  expect(errors).toEqual([])
})

test("nothing of the content leaves in any request", async ({
  page,
  context,
}) => {
  const requests: string[] = []
  context.on("request", (request) => {
    requests.push(
      [
        request.url(),
        JSON.stringify(request.headers()),
        request.postData() ?? "",
      ].join(" ")
    )
  })
  await page.goto("/limpa-log")
  // Let the page finish fetching its own pieces.
  await page.waitForLoadState("networkidle")
  await page.waitForTimeout(1500)
  const before = requests.length

  await paste(page, LOG)
  await expect(result(page)).toBeVisible()
  await page.waitForTimeout(1000)

  const after = requests.slice(before).filter((r) => !/^(blob|data):/.test(r))
  expect(after).toEqual([])
  for (const piece of [SECRET, "canary.person", "529.982"]) {
    expect(requests.join("\n")).not.toContain(piece)
  }
  const stored = await page.evaluate(async () =>
    JSON.stringify([
      { ...localStorage },
      { ...sessionStorage },
      document.cookie,
      location.href,
      await indexedDB.databases(),
    ])
  )
  expect(stored).not.toContain("canary")
})

test("the browser itself refuses a connection from the page", async ({
  page,
}) => {
  await page.goto("/limpa-log")
  const blocked = await page.evaluate(() =>
    fetch("/favicon.svg").then(
      () => false,
      () => true
    )
  )
  expect(blocked).toBe(true)
})

test("has no analytics or session recording", async ({ page }) => {
  await page.goto("/limpa-log")
  const html = await page.content()
  expect(html).not.toContain("clarity")
  expect(html).not.toContain("_vercel/insights")
})

test("works offline once open", async ({ page, context }) => {
  await page.goto("/limpa-log")
  await page.waitForLoadState("networkidle")
  await page.waitForTimeout(1500)
  await context.setOffline(true)
  await page.getByRole("button", { name: "See an example" }).click()
  await expect(result(page)).toContainText("secrets removed")
})

test("copies and downloads the clean text", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "needs to read the clipboard")
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/limpa-log")
  await paste(page, LOG)
  await expect(result(page)).toBeVisible()

  await page.getByRole("button", { name: "Copy clean text" }).click()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain("password=[SECRET_1]")
  expect(copied).not.toContain(SECRET)

  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "Download" }).click()
  const file = await (await download).path()
  expect(await readFile(file, "utf8")).toBe(copied)
})

test("keeps a value on request, with a way back", async ({ page }) => {
  await page.goto("/limpa-log")
  await paste(page, LOG)
  await page.getByRole("button", { name: "Keep [EMAIL_1]" }).click()
  await expect(page.locator("main")).toContainText("canary.person@exemplo.com")
  await page.getByRole("button", { name: "Undo" }).click()
  await expect(page.locator("main")).not.toContainText("canary.person@")
})

test("changes language without losing the text", async ({ page }) => {
  await page.goto("/limpa-log")
  await paste(page, LOG)
  await expect(result(page)).toBeVisible()
  await page.getByRole("button", { name: /^Language/ }).click()
  await page.getByRole("menuitemradio", { name: "Português" }).click()
  await expect(page).toHaveURL("/pt/limpa-log")
  await expect(page.getByText("[SEGREDO_1]").first()).toBeVisible()
})

for (const [path, heading] of [
  ["/pt/limpa-log", "Cole o log."],
  ["/zh/limpa-log", "粘贴日志。"],
]) {
  test(`${path} is prerendered in its language`, async ({ request }) => {
    expect(await (await request.get(path)).text()).toContain(heading)
  })
}

test("says why a file cannot be cleaned", async ({ page }) => {
  await page.goto("/limpa-log")
  await page.locator('input[type="file"]').setInputFiles({
    name: "report.zip",
    mimeType: "application/zip",
    buffer: Buffer.from([80, 75, 3, 4, 0, 0, 1]),
  })
  await expect(page.getByRole("alert")).toContainText("report.zip")
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByLabel("Your log")).toBeVisible()
})

test.describe("on a small phone", () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true })

  for (const path of ["/limpa-log", "/fr/limpa-log"]) {
    test(`${path} never scrolls sideways`, async ({ page }) => {
      await page.goto(path)
      const width = () =>
        page.evaluate(() => document.documentElement.scrollWidth)
      expect(await width()).toBe(320)
      await page.locator('input[type="file"]').setInputFiles({
        name: "a.log",
        mimeType: "text/plain",
        buffer: Buffer.from(LOG),
      })
      await expect(
        page.getByRole("heading", { level: 2 }).first()
      ).toBeVisible()
      await page.waitForTimeout(2500)
      expect(await width()).toBe(320)
    })
  }
})

test("the site leads to the tool, and the tool says who made it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/pt")
  await page.getByRole("link", { name: "ferramentas" }).first().click()
  await expect(page).toHaveURL("/pt/tools")
  await page.getByRole("link", { name: "Abrir o limpa-log" }).click()
  await expect(page).toHaveURL("/pt/limpa-log")
  await expect(page.getByRole("contentinfo")).toContainText(
    "Lucas Pedro da Hora"
  )
})

test("the header's tabs fit a small laptop in every language", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 700 })
  for (const path of ["/", "/pt", "/es", "/fr", "/zh"]) {
    await page.goto(path)
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth
    )
    expect(width, path).toBeLessThanOrEqual(1024)
    const tabs = await page.locator("header nav a").evaluateAll((links) =>
      links
        .filter((a) => a.getClientRects().length)
        .map((a) => a.getBoundingClientRect())
        .map((r) => [r.left, r.right, r.top])
    )
    const box = await page.locator("header > div > div").last().boundingBox()
    expect(new Set(tabs.map(([, , top]) => top)).size, path).toBe(1)
    expect(Math.max(...tabs.map(([, right]) => right)), path).toBeLessThan(
      box!.x
    )
  }
})

test("restores the reply with the real values", async ({ page }) => {
  await page.goto("/limpa-log")
  await paste(page, LOG)
  await page.getByRole("button", { name: "Restore reply" }).click()
  await page.getByLabel("The AI's reply").fill("Rotate [SECRET_1] now")
  await expect(page.getByRole("dialog")).toContainText(`Rotate ${SECRET} now`)
})

test("takes the next log from the result, with a way back", async ({
  page,
  browserName,
}) => {
  // Only Chromium carries data in a paste made by a script.
  test.skip(browserName !== "chromium", "synthetic paste")
  await page.goto("/limpa-log")
  await paste(page, LOG)
  await expect(result(page)).toBeVisible()
  await page.evaluate(() => {
    const data = new DataTransfer()
    data.setData("text", "token=Nx4-second-log-77")
    document.body.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData: data, bubbles: true })
    )
  })
  await expect(page.locator("main")).toContainText("token=[SECRET_1]")
  await page.getByRole("button", { name: "Undo" }).click()
  await expect(page.getByText("[EMAIL_1]").first()).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByLabel("Your log")).toBeVisible()
})

test("hides a word selected in the text", async ({ page }) => {
  await page.goto("/limpa-log")
  await paste(page, `${LOG}\nowner=Fulano`)
  await expect(result(page)).toBeVisible()
  await page
    .getByText("owner=Fulano")
    .first()
    .evaluate((element) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const at = node.textContent!.indexOf("Fulano")
        if (at < 0) continue
        const range = document.createRange()
        range.setStart(node, at)
        range.setEnd(node, at + 6)
        getSelection()!.removeAllRanges()
        getSelection()!.addRange(range)
      }
    })
  await page.getByRole("button", { name: "Hide “Fulano”" }).click()
  await expect(page.locator("main")).toContainText("owner=[TERM_1]")
})

test("the header opens the tool straight from its card", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/pt")
  await page.getByRole("button", { name: "Submenu de ferramentas" }).click()
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: /limpa-log/ })
    .click()
  await expect(page).toHaveURL("/pt/limpa-log")
})

test("opens again without a network, in any language", async ({
  page,
  context,
}) => {
  await page.goto("/limpa-log")
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.reload()
  await page.getByRole("button", { name: "See an example" }).click()
  await expect(result(page)).toContainText("secrets removed")
  await page.goto("/pt/limpa-log")
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Cole o log."
  )
})

test("the offline worker leaves the site alone and takes no messages", async ({
  page,
  request,
}) => {
  const worker = await (await request.get("/limpa-log-sw.js")).text()
  expect(worker).not.toContain('addEventListener("message"')
  expect(worker).not.toContain('"/pt/projects"')
  const html = await (await request.get("/pt/limpa-log")).text()
  expect(html).toContain('href="/limpa-log-pt.webmanifest"')
  await page.goto("/limpa-log")
  const app = await (await request.get("/limpa-log-en.webmanifest")).json()
  expect(app.start_url).toBe("/limpa-log")
})

test("offers to install, and the bar still fits a small phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto("/fr/limpa-log")
  await page.waitForLoadState("networkidle")
  await page.evaluate(() =>
    window.dispatchEvent(new Event("beforeinstallprompt", { cancelable: true }))
  )
  await expect(page.getByRole("button", { name: "Installer" })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320
  )
})

test("examines the base64 bodies of a HAR", async ({ page }) => {
  const body = Buffer.from(`{"password":"${SECRET}"}`).toString("base64")
  await page.goto("/limpa-log")
  await paste(
    page,
    JSON.stringify({ content: { text: body, encoding: "base64" } })
  )
  await expect(page.locator("main")).toContainText("decoded and examined: 1")
  await expect(page.locator("main")).toContainText("[SECRET_1]")
  await expect(page.locator("main")).not.toContainText(body)
})

test("a press on the arrow keeps a card the mouse had opened", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/pt")
  const arrow = page.getByRole("button", { name: "Submenu de ferramentas" })
  const link = page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: /limpa-log/ })
  await arrow.hover()
  await expect(link).toBeVisible()
  await arrow.click()
  await expect(link).toBeVisible()
  await arrow.click()
  await expect(link).toBeHidden()
  await arrow.press("Enter")
  await expect(link).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(link).toBeHidden()
  await expect(arrow).toBeFocused()
})
