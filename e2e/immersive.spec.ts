import { gzipSync } from "node:zlib"
import { expect, type Page, test } from "@playwright/test"
import { SCENE_KB } from "../src/presentation/immersive/stage/sceneSize"

const entry = (page: Page) => page.getByRole("button", { name: "immersive" })
const mode = (page: Page) => page.getByRole("dialog")
const stop = (page: Page, name: string) =>
  mode(page).getByRole("button", { name, exact: false })
const heading = (page: Page) => mode(page).getByRole("heading", { level: 2 })

/** Files of the mode the page asked for so far. */
function watch(page: Page) {
  const files: string[] = []
  page.on("request", (request) => {
    if (/\/assets\/immersive-/.test(request.url())) files.push(request.url())
  })
  return files
}

async function enter(page: Page, path = "/") {
  await page.goto(path)
  await entry(page).click()
  await expect(mode(page)).toBeVisible()
}

test("nothing is downloaded before it is asked for", async ({ page }) => {
  const files = watch(page)
  await page.goto("/")
  await expect(entry(page)).toBeVisible()
  await page.waitForLoadState("networkidle")
  // Passing over the button is not asking for it.
  await entry(page).evaluate((button) => {
    for (const type of ["pointerover", "pointerout"]) {
      button.dispatchEvent(new PointerEvent(type, { bubbles: true }))
    }
  })
  await page.waitForTimeout(400)
  expect(files).toEqual([])

  await entry(page).hover()
  await expect.poll(() => files.length).toBeGreaterThan(0)
  await expect(mode(page)).toHaveCount(0)
})

test("saving data, nothing comes unasked, and the scene says its size", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true, effectiveType: "4g" },
    })
  )
  const files = watch(page)
  await page.goto("/")
  await entry(page).hover()
  await page.waitForTimeout(500)
  expect(files).toEqual([])
  await entry(page).click()
  await expect(mode(page)).toBeVisible()

  const scene = () => files.filter((file) => file.includes("createScene"))
  await expect(mode(page)).toContainText("tier 0")
  await page.waitForTimeout(500)
  expect(scene()).toEqual([])
  const load = mode(page).getByRole("button", { name: `${SCENE_KB} KB` })
  const coming = page.waitForResponse(/createScene/)
  await load.click()
  const size = gzipSync(await (await coming).body()).length / 1000
  expect(Math.abs(size - SCENE_KB) / SCENE_KB).toBeLessThan(0.1)
  await expect(load).toHaveCount(0)
  await expect(mode(page)).toContainText("webgl2")
})

test("leaves by Escape, button and Back, to the same place and focus", async ({
  page,
}) => {
  await page.goto("/")
  await entry(page).scrollIntoViewIfNeeded()
  await page.evaluate(() => window.scrollBy({ top: 60, behavior: "instant" }))
  const before = await page.evaluate(() => window.scrollY)
  expect(before).toBeGreaterThan(0)

  const ways = [
    () => page.keyboard.press("Escape"),
    () => mode(page).getByRole("button", { name: "exit" }).click(),
    () => page.goBack(),
  ]
  for (const leave of ways) {
    await entry(page).click()
    await expect(mode(page)).toBeVisible()
    await stop(page, "stack").click()
    await leave()
    await expect(mode(page)).toHaveCount(0)
    await expect(entry(page)).toBeFocused()
    expect(await page.evaluate(() => window.scrollY)).toBe(before)
  }
  await expect(page).toHaveURL("/")
})

test("walks with the keyboard alone, and never loses the focus", async ({
  page,
}) => {
  await page.goto("/")
  await entry(page).focus()
  await page.keyboard.press("Enter")
  await expect(stop(page, "boot")).toBeFocused()

  await page.keyboard.press("ArrowRight")
  await expect(heading(page)).toHaveText("Projects")
  await expect(mode(page).getByRole("status")).toHaveText("2/5: projects")

  // The focus is on a row that the next stop does not have.
  await mode(page)
    .getByRole("button", { name: /Baixou/ })
    .focus()
  await page.keyboard.press("Enter")
  await expect(mode(page).getByText("A price tracker")).toBeVisible()
  await page.keyboard.press("4")
  await expect(heading(page)).toHaveText("Experience")
  await page.keyboard.press("5")
  await expect(heading(page)).toHaveText("Contact")
  await page.keyboard.press("ArrowRight")
  await expect(heading(page)).toHaveText("Contact")
  await page.keyboard.press("ArrowLeft")
  await expect(heading(page)).toHaveText("Experience")

  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab")
    // The browser's own controls count as outside, never the page underneath.
    expect(
      await page.evaluate(
        () =>
          document.activeElement === document.body ||
          !!document.activeElement?.closest("dialog")
      )
    ).toBe(true)
  }
})

test("a case takes the mode's place, and Back returns to the page", async ({
  page,
}) => {
  await page.goto("/")
  await entry(page).scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => window.scrollY)
  await entry(page).click()
  await stop(page, "projects").click()
  await mode(page)
    .getByRole("button", { name: /Conduit/ })
    .click()
  await mode(page).getByRole("link", { name: "Read the case" }).click()

  await expect(page).toHaveURL("/projects/conduit")
  await expect(mode(page)).toHaveCount(0)
  expect(
    await page.evaluate(() => document.documentElement.style.overflow)
  ).toBe("")

  await page.goBack()
  await expect(page).toHaveURL("/")
  await expect(mode(page)).toHaveCount(0)
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeCloseTo(before, -1)
})

test("a reload is the page again, without the download", async ({ page }) => {
  await enter(page)
  const files = watch(page)
  await page.reload()
  await expect(entry(page)).toBeVisible()
  await page.waitForLoadState("networkidle")
  await expect(mode(page)).toHaveCount(0)
  expect(files).toEqual([])
})

test("one push of the wheel is one stop, and the page stays put", async ({
  page,
}) => {
  await enter(page)
  const before = await page.evaluate(() => window.scrollY)
  await page.mouse.move(300, 400)
  // All at once, as a hand does: waiting for each would make them gestures of
  // their own while the scene is starting.
  await Promise.all(Array.from({ length: 12 }, () => page.mouse.wheel(0, 90)))
  await expect(heading(page)).toHaveText("Projects")
  await page.waitForTimeout(300)
  await expect(heading(page)).toHaveText("Projects")
  expect(await page.evaluate(() => window.scrollY)).toBe(before)
})

test("startx opens it, and leaving goes back to the prompt", async ({
  page,
}) => {
  await page.goto("/")
  const input = page.getByLabel("Terminal command")
  await input.fill("startx")
  await input.press("Enter")
  await expect(mode(page)).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(input).toBeFocused()
})

test("says so when it cannot be downloaded, and the page goes on", async ({
  page,
}) => {
  await page.route(/\/assets\/immersive-/, (route) => route.abort())
  await page.goto("/")
  await entry(page).click()
  await expect(entry(page)).toContainText("Error loading")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
})

/** Moves over the picture until something answers to the mouse. */
async function findCartridge(page: Page) {
  const canvas = page.locator(".im-canvas")
  const box = (await canvas.boundingBox())!
  for (let y = 0.35; y < 0.8; y += 0.05) {
    for (let x = 0.08; x < 0.95; x += 0.05) {
      const at = [box.x + box.width * x, box.y + box.height * y] as const
      await page.mouse.move(...at)
      await page.waitForTimeout(60)
      if ((await canvas.getAttribute("data-pointing")) === "true") return at
    }
  }
  throw new Error("no cartridge answers")
}

test("a cartridge in the scene lights its row, and pressed opens it", async ({
  page,
}) => {
  await enter(page)
  await expect(page.locator('.im-scene[data-drawn="true"]')).toBeVisible()
  await expect(page.locator(".im-picture")).toHaveCount(0)
  await stop(page, "projects").click()
  await page.waitForTimeout(2000)

  await findCartridge(page)
  const row = mode(page).locator('.im-row[data-pointed="true"]')
  await expect(row).toHaveCount(1)
  const name = (await page.locator(".im-pointed").textContent())!
  await expect(row).toContainText(name)

  await page.mouse.down()
  await page.mouse.up()
  await expect(mode(page).locator('[aria-expanded="true"]')).toContainText(name)
  await expect(
    mode(page).getByRole("link", { name: "Read the case" })
  ).toBeVisible()
  // The keyboard is still where it was.
  await expect(stop(page, "projects")).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(heading(page)).toHaveText("Stack")
  await expect(page.locator(".im-pointed")).toHaveCount(0)
})

test("a row under the mouse points at its cartridge", async ({ page }) => {
  await enter(page)
  await expect(page.locator('.im-scene[data-drawn="true"]')).toBeVisible()
  await stop(page, "projects").click()
  await mode(page)
    .getByRole("button", { name: /Conduit/ })
    .hover()
  await expect(page.locator(".im-pointed")).toHaveText("Conduit")
})

test("without the scene, the drawing goes on at the same stop", async ({
  page,
}) => {
  await page.route(/createScene/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    await route.abort()
  })
  await enter(page)
  await stop(page, "stack").click()
  await expect(mode(page)).toContainText("3D did not start")
  await expect(page.locator(".im-picture")).toBeVisible()
  await expect(page.locator(".im-canvas")).toHaveCount(0)
  await expect(heading(page)).toHaveText("Stack")
})

test("if the device takes the graphics away, the drawing is back", async ({
  page,
}) => {
  await enter(page)
  await expect(page.locator('.im-scene[data-drawn="true"]')).toBeVisible()
  await stop(page, "experience").click()
  await page.locator(".im-canvas").evaluate((canvas: HTMLCanvasElement) => {
    canvas
      .getContext("webgl2")!
      .getExtension("WEBGL_lose_context")!
      .loseContext()
  })
  await expect(mode(page)).toContainText("tier 0")
  await expect(page.locator(".im-picture")).toBeVisible()
  await expect(heading(page)).toHaveText("Experience")
})

test.describe("with less motion", () => {
  const still = (page: Page) =>
    page.evaluate(() => {
      const world = document.querySelector(".im-world")!
      return parseFloat(getComputedStyle(world).transitionDuration) === 0
    })

  test("asked for by the system: a still picture that says why", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await enter(page)
    await expect(mode(page)).toContainText("tier 0")
    await expect(mode(page)).toContainText("less motion is on")
    expect(await still(page)).toBe(true)
  })

  test("a cartridge in the drawing opens its project, without a scene", async ({
    page,
  }) => {
    const files = watch(page)
    await page.emulateMedia({ reducedMotion: "reduce" })
    await enter(page)
    await stop(page, "projects").click()
    await page.locator(".im-cartridge").first().click()
    await expect(mode(page).locator('[aria-expanded="true"]')).toHaveCount(1)
    expect(files.filter((file) => file.includes("createScene"))).toEqual([])
  })

  test("asked for by the system wins over motion turned on in the site", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.addInitScript(() =>
      localStorage.setItem("portfolio:motion", "on")
    )
    await enter(page)
    await expect(mode(page)).toContainText("less motion is on")
    expect(await still(page)).toBe(true)
  })

  test("asked for in the site: the same", async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem("portfolio:motion", "off")
    )
    await enter(page)
    await expect(mode(page)).toContainText("less motion is on")
    expect(await still(page)).toBe(true)
  })
})

for (const [path, exit] of [
  ["/", "exit"],
  ["/pt", "sair"],
  ["/es", "salir"],
  ["/fr", "quitter"],
  ["/zh", "退出"],
]) {
  test(`fits a phone, with room for a finger, in ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await enter(page, path)
    const controls = mode(page).locator("button, a")
    for (const key of ["1", "2", "3", "4", "5"]) {
      await page.keyboard.press(key)
      const small = await controls.evaluateAll((all) =>
        all
          .map((control) => {
            const { width, height, right } = control.getBoundingClientRect()
            return width < 44 || height < 44 || right > 390
              ? control.textContent
              : null
          })
          .filter(Boolean)
      )
      expect(small).toEqual([])
      expect(
        await page
          .locator(".im-panel")
          .evaluate((panel) => panel.scrollWidth - panel.clientWidth)
      ).toBe(0)
    }
    await expect(mode(page).getByRole("button", { name: exit })).toBeVisible()
  })
}
