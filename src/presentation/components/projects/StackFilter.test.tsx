import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { locale } from "@/infrastructure/content/en"
import { LanguageProvider } from "@/presentation/contexts/LanguageContext"
import { StackFilter } from "./StackFilter"

const view = (active: string | null) => (
  <MemoryRouter>
    <LanguageProvider locale={locale}>
      <StackFilter stacks={["Rust", "React"]} active={active} />
    </LanguageProvider>
  </MemoryRouter>
)

const chip = (name: string) => screen.getByRole("link", { name })

describe("stack filter", () => {
  it("moves the selection on the click, before the list catches up", async () => {
    render(view("rust"))
    await userEvent.click(chip(locale.t.projects.filter_all))

    // `active` has not changed yet: the list is still re-rendering.
    expect(chip("Rust")).not.toHaveAttribute("aria-current")
    expect(chip(locale.t.projects.filter_all)).toHaveAttribute("aria-current")
  })

  it("follows the URL when something else changes it", async () => {
    const { rerender } = render(view("rust"))
    await userEvent.click(chip(locale.t.projects.filter_all))
    rerender(view(null))
    rerender(view("react"))

    expect(chip("React")).toHaveAttribute("aria-current")
    expect(chip(locale.t.projects.filter_all)).not.toHaveAttribute(
      "aria-current"
    )
  })
})
