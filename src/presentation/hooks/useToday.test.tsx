import { act } from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { toCalendarDay } from "@/domain/value-objects/CalendarDay"
import { getYearsOfExperience } from "@/domain/value-objects/YearsOfExperience"
import { rootErrorOptions } from "@/infrastructure/browser/rootErrorOptions"
import { BuildDayContext } from "@/presentation/contexts/buildDayContext"
import { useToday } from "./useToday"

function Dated() {
  const today = useToday()
  return (
    <p>
      © {today.getFullYear()} · {getYearsOfExperience(today)}+
    </p>
  )
}

/** Prerenders on one day and opens that HTML on another. */
async function visit(built: Date, visited: Date) {
  vi.setSystemTime(built)
  const app = (
    <BuildDayContext value={toCalendarDay(built)}>
      <Dated />
    </BuildDayContext>
  )
  const container = document.createElement("div")
  container.innerHTML = renderToString(app)
  const prerendered = container.textContent

  vi.setSystemTime(visited)
  const onRecoverableError = vi.fn()
  await act(async () => {
    hydrateRoot(container, app, { onRecoverableError })
  })
  return { prerendered, shown: container.textContent, onRecoverableError }
}

describe("useToday in a prerendered page", () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it.each([
    [
      "the next year",
      new Date(2026, 11, 30),
      new Date(2027, 0, 1),
      "© 2027 · 5+",
    ],
    [
      "two years later",
      new Date(2026, 11, 30),
      new Date(2028, 5, 1),
      "© 2028 · 6+",
    ],
    [
      "the career anniversary",
      new Date(2027, 7, 31),
      new Date(2027, 8, 1),
      "© 2027 · 6+",
    ],
    [
      "a clock behind the build",
      new Date(2027, 0, 1),
      new Date(2026, 11, 31),
      "© 2026 · 5+",
    ],
  ])("hydrates cleanly in %s", async (_, built, visited, expected) => {
    const { shown, onRecoverableError } = await visit(built, visited)

    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(shown).toBe(expected)
  })

  it("does not raise a window error when text differs anyway", async () => {
    const raised = vi.fn()
    window.addEventListener("error", raised)
    vi.spyOn(console, "warn").mockImplementation(() => {})
    const container = document.createElement("div")
    container.innerHTML = "<p>old</p>"

    await act(async () => {
      hydrateRoot(container, <p>new</p>, rootErrorOptions)
    })

    window.removeEventListener("error", raised)
    expect(container.textContent).toBe("new")
    expect(console.warn).toHaveBeenCalled()
    expect(raised).not.toHaveBeenCalled()
  })
})
