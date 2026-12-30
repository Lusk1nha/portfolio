import { test, expect, type Locator, type Page } from "@playwright/test"

/** The tool's screens: where the buttons are, how big, and what they do. */

const SECRET = "Zq7-canary-9f3k2"
const LOG = `2026-03-14 login user=canary.person@exemplo.com ip=203.0.113.45
password=${SECRET}
cpf=529.982.247-25
owner=Fulano`

const SIZES = {
  "small phone": { width: 320, height: 568 },
  phone: { width: 390, height: 844 },
  tablet: { width: 820, height: 1180 },
  laptop: { width: 1024, height: 700 },
  desktop: { width: 1440, height: 900 },
}
const PATHS = [
  "/limpa-log",
  "/pt/limpa-log",
  "/es/limpa-log",
  "/fr/limpa-log",
  "/zh/limpa-log",
]

const field = (page: Page) => page.locator("#log")
const dock = (page: Page) => page.locator("[data-dock]")
const count = (page: Page) => page.locator("main strong").first()

async function open(page: Page, path = "/limpa-log") {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(path)
}

/** By file, which is the same in every language. */
async function load(page: Page, text = LOG, name = "a.log") {
  await page.locator('input[type="file"]').setInputFiles({
    name,
    mimeType: "text/plain",
    buffer: Buffer.from(text),
  })
  await expect(dock(page)).toBeVisible()
}

const boxes = async (locator: Locator) =>
  Promise.all(
    (await locator.all()).map(async (each) => (await each.boundingBox())!)
  )

/** Buttons and links a finger could not hit, or words cut off inside one. */
const faults = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>(
      "header button, header a, main button, main [role=tab]"
    )) {
      // Inside the log a marker is as tall as its line.
      if (el.closest("ol") || el.dataset.span !== undefined) continue
      if (!el.getClientRects().length) continue
      const { width, height } = el.getBoundingClientRect()
      const name = (
        el.textContent ||
        el.getAttribute("aria-label") ||
        ""
      ).trim()
      if (width < 43.5 || height < 43.5) {
        found.push(`small: ${name} ${width}x${height}`)
      }
      for (const span of el.querySelectorAll("span")) {
        // A pixel wide means it is there for a screen reader only.
        if (span.clientWidth > 1 && span.scrollWidth > span.clientWidth + 1) {
          found.push(`cut: ${name}`)
        }
      }
      if (el.scrollWidth > el.clientWidth + 1) found.push(`spills: ${name}`)
    }
    return found
  })

const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

for (const [size, viewport] of Object.entries(SIZES)) {
  test.describe(`on a ${size}`, () => {
    test.use({ viewport, hasTouch: viewport.width < 1000 })

    for (const path of PATHS) {
      test(`${path}: start screen fits, with buttons of one height`, async ({
        page,
      }) => {
        await open(page, path)
        const actions = field(page).locator("xpath=..").getByRole("button")
        await expect(actions).toHaveCount(3)
        const heights = (await boxes(actions)).map((box) =>
          Math.round(box.height)
        )
        expect(new Set(heights)).toEqual(new Set([48]))
        expect(await sideways(page)).toBe(0)
      })

      test(`${path}: result fits, and its actions stay on screen`, async ({
        page,
      }) => {
        await open(page, path)
        await load(page)

        const actions = dock(page).getByRole("button")
        await expect(actions).toHaveCount(3)
        const all = await boxes(actions)
        for (const box of all) {
          expect(Math.round(box.height)).toBe(48)
          expect(box.x).toBeGreaterThanOrEqual(0)
          expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
          expect(box.y + box.height).toBeLessThanOrEqual(viewport.height)
        }
        // One row, in order: copy, restore, download.
        expect(new Set(all.map((box) => Math.round(box.y))).size).toBe(1)
        expect(all[0].x + all[0].width).toBeLessThanOrEqual(all[1].x)
        expect(all[1].x + all[1].width).toBeLessThanOrEqual(all[2].x)
        expect(all[0].width).toBeGreaterThanOrEqual(all[2].width)

        expect(await faults(page)).toEqual([])
        expect(await sideways(page)).toBe(0)
      })
    }

    test("the end of the page is not hidden under the actions", async ({
      page,
    }) => {
      await open(page)
      await load(page)
      await page.mouse.wheel(0, 5000)
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
      const credit = page.getByRole("contentinfo").getByRole("link").last()
      const link = (await credit.boundingBox())!
      const bar = (await dock(page).boundingBox())!
      const floating = await dock(page).evaluate(
        (el) => getComputedStyle(el).position === "fixed"
      )
      if (floating) expect(link.y + link.height).toBeLessThanOrEqual(bar.y)
    })
  })
}

test.describe("using the result", () => {
  test.beforeEach(async ({ page, context, browserName }) => {
    // Only Chromium lets a test read the clipboard.
    if (browserName === "chromium") {
      await context.grantPermissions(["clipboard-read", "clipboard-write"])
    }
    await open(page)
    await load(page)
  })

  const copied = (page: Page) =>
    page.evaluate(() => navigator.clipboard.readText())

  test("says what comes next, before and after copying", async ({
    browserName,
    page,
  }) => {
    test.skip(browserName !== "chromium", "needs to read the clipboard")
    await expect(dock(page)).toContainText("Then bring the answer back")
    await dock(page).getByRole("button", { name: "Copy clean text" }).click()
    await expect(dock(page)).toContainText("Copied. Paste it into the AI")
    // A new choice makes the clipboard stale, and the guide says so.
    await page.getByRole("button", { name: /^emails \d/ }).click()
    await expect(dock(page)).toContainText("Then bring the answer back")
  })

  test("switches a kind off and on from its chip", async ({ page }) => {
    const chip = page.getByRole("button", { name: /^emails \d/ })
    await chip.click()
    await expect(chip).toHaveAttribute("aria-pressed", "false")
    await expect(page.locator("main")).toContainText("canary.person@")
    await chip.click()
    await expect(page.locator("main")).not.toContainText("canary.person@")
  })

  test("walks through what is worth checking", async ({ page }) => {
    const check = page.getByRole("button", { name: /^Check \d/ })
    const focused = () =>
      page.evaluate(() => document.activeElement?.getAttribute("data-span"))
    await check.click()
    await expect.poll(focused).toBeTruthy()
    const first = await focused()
    await check.click()
    await expect.poll(async () => (await focused()) ?? first).not.toBe(first)
  })

  test("copies, downloads and restores from the keyboard", async ({
    browserName,
    page,
  }) => {
    test.skip(browserName !== "chromium", "needs to read the clipboard")
    await page.keyboard.press("c")
    await expect.poll(() => copied(page)).toContain("[SECRET_1]")
    const download = page.waitForEvent("download")
    await page.keyboard.press("b")
    expect((await download).suggestedFilename()).toContain("a")
    await page.keyboard.press("r")
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toBeHidden()
    // Closing the dialog must not throw the result away.
    await expect(dock(page)).toBeVisible()
  })

  test("copies the clean text with Ctrl+C when nothing is selected", async ({
    browserName,
    page,
  }) => {
    test.skip(browserName !== "chromium", "needs to read the clipboard")
    await page.keyboard.press("Control+c")
    await expect.poll(() => copied(page)).toContain("[SECRET_1]")
  })

  test("takes the next log with V from the clipboard", async ({
    browserName,
    page,
  }) => {
    test.skip(browserName !== "chromium", "needs to read the clipboard")
    await page.evaluate(() =>
      navigator.clipboard.writeText("token=Nx4-second-77")
    )
    await page.keyboard.press("v")
    await expect(page.locator("main")).toContainText("token=[SECRET_1]")
  })

  test("starts over with New log, and can come back", async ({ page }) => {
    await page.getByRole("button", { name: "New log" }).click()
    await expect(field(page)).toBeVisible()
    await page.getByRole("button", { name: "Undo" }).click()
    await expect(dock(page)).toBeVisible()
  })

  test("pastes the reply in one press and copies it restored", async ({
    browserName,
    page,
  }) => {
    test.skip(browserName !== "chromium", "needs to read the clipboard")
    await page.evaluate(() =>
      navigator.clipboard.writeText("Change [SECRET_1] for [EMAIL_1]")
    )
    await dock(page).getByRole("button", { name: "Restore reply" }).click()
    const dialog = page.getByRole("dialog")
    await dialog.getByRole("button", { name: "Paste reply" }).click()
    await expect(dialog).toContainText("2 values put back")
    await dialog.getByRole("button", { name: "Copy restored" }).click()
    await expect
      .poll(() => copied(page))
      .toBe(`Change ${SECRET} for canary.person@exemplo.com`)
  })

  test("hides typed words, and keeps what was already chosen", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /^emails \d/ }).click()
    await page.getByRole("button", { name: "Hide a word" }).click()
    await page.getByRole("textbox").fill("Fulano")
    await page.getByRole("button", { name: "Apply" }).click()
    await expect(page.locator("main")).toContainText("owner=[TERM_1]")
    await expect(page.locator("main")).toContainText("canary.person@")
  })

  test("shows the original while comparing", async ({ page }) => {
    await page.getByRole("slider").press("End")
    await expect(page.locator("main")).toContainText(SECRET)
    await page.getByRole("slider").press("Home")
    await expect(page.locator("main")).not.toContainText(SECRET)
  })

  test("lists the findings without showing the values", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole("tab", { name: /Findings/ }).click()
    const list = page.locator("main ol")
    await expect(list).toContainText("[CPF_1]")
    await expect(list).not.toContainText("529.982.247-25")
    await expect(list).not.toContainText(SECRET)
  })

  test("keeps the text through a change of language", async ({ page }) => {
    await page.getByRole("button", { name: /^Language/ }).click()
    await page.getByRole("menuitemradio", { name: "Español" }).click()
    await expect(dock(page)).toContainText("Restaurar")
    await expect(count(page)).toHaveText("4")
  })
})

test.describe("feeding it", () => {
  test.beforeEach(async ({ page }) => open(page))

  test("counts the lines being typed and clears them", async ({ page }) => {
    await field(page).fill("one\ntwo\nthree")
    await expect(page.locator("main")).toContainText("3 lines")
    await page.getByRole("button", { name: "Clear field" }).click()
    await expect(field(page)).toHaveValue("")
    await expect(field(page)).toBeFocused()
  })

  test("cleans with Ctrl+Enter", async ({ page }) => {
    await field(page).fill(LOG)
    await field(page).press("Control+Enter")
    await expect(dock(page)).toBeVisible()
  })

  test("takes a dropped text", async ({ page }) => {
    await page.evaluate((text) => {
      const data = new DataTransfer()
      data.setData("text", text)
      document.body.dispatchEvent(
        new DragEvent("drop", { dataTransfer: data, bubbles: true })
      )
    }, LOG)
    await expect(count(page)).toHaveText("4")
  })

  test("says plainly when there was nothing to hide", async ({ page }) => {
    await load(page, "request done in 12ms\nstatus=200")
    await expect(
      page.getByRole("heading", { name: "No known secrets" })
    ).toBeVisible()
    await expect(page.getByRole("button", { name: /^Check/ })).toHaveCount(0)
  })

  for (const [what, buffer, words] of [
    ["an empty file", Buffer.from(""), /empty|nothing/i],
    ["a binary file", Buffer.from([1, 0, 2, 0]), /binary/i],
    ["a file past 20 MB", Buffer.alloc(21 * 1024 * 1024, 97), /20 MB/],
  ] as const) {
    test(`refuses ${what} and goes back`, async ({ page }) => {
      await page.locator('input[type="file"]').setInputFiles({
        name: "x.log",
        mimeType: "text/plain",
        buffer,
      })
      await expect(page.getByRole("alert")).toContainText(words)
      await page.getByRole("button", { name: "Try again" }).click()
      await expect(field(page)).toBeVisible()
    })
  }

  test("stays responsive with a very large log", async ({ page }) => {
    const line = "2026-03-14 INFO api password=Zq81kdLm9 ok\n"
    test.slow()
    await page.locator('input[type="file"]').setInputFiles({
      name: "big.log",
      mimeType: "text/plain",
      buffer: Buffer.from(line.repeat(120_000)),
    })
    await expect(dock(page)).toBeVisible({ timeout: 30_000 })
    await expect(count(page)).toHaveText("1")
    // Only what is in view is drawn.
    expect(await page.locator("[data-line]").count()).toBeLessThan(400)
    await page.getByRole("slider").press("End")
    await expect(page.locator("main")).toContainText("Zq81kdLm9")
  })
})

test("shows every step of the trip before the first log", async ({ page }) => {
  await open(page)
  await expect(page.getByText("Restore the answer")).toBeVisible()
})

test("a focused field shows one border, not two", async ({ page }) => {
  await open(page)
  const outline = () =>
    page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)
  await field(page).focus()
  expect(await outline()).toBe("none")

  await load(page)
  await page.getByRole("button", { name: "Restore reply" }).click()
  await page.getByLabel("The AI's reply").focus()
  expect(await outline()).toBe("none")
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Hide a word" }).click()
  await page.getByRole("textbox").focus()
  expect(await outline()).toBe("none")
})

test("the start buttons sit inside their card with the same room around", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await open(page)
  const card = (await field(page).locator("xpath=..").boundingBox())!
  const text = (await field(page).boundingBox())!
  const [main, file, example] = await boxes(
    field(page).locator("xpath=..").getByRole("button")
  )
  const room = (value: number) => Math.round(value)
  const bottom = card.y + card.height
  for (const button of [main, file, example]) {
    expect(room(button.height)).toBe(48)
    expect(room(bottom - button.y - button.height)).toBe(11)
    expect(button.y).toBeGreaterThanOrEqual(text.y + text.height)
  }
  expect(room(file.x - card.x)).toBe(
    room(card.x + card.width - main.x - main.width)
  )
})

test("the notice waits while the pointer is on it, and can be closed", async ({
  page,
}) => {
  await open(page)
  await load(page)
  await page.getByRole("button", { name: "New log" }).click()
  const notice = page.getByRole("status").filter({ hasText: "Log cleared" })
  await notice.getByText("Log cleared").hover()
  await page.waitForTimeout(8000)
  await expect(notice.getByRole("button", { name: "Undo" })).toBeVisible()
  await notice.getByRole("button", { name: "Close" }).click()
  await expect(notice).toHaveCount(0)
})
