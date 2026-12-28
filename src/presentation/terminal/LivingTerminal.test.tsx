import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { LanguageProvider } from "@/presentation/contexts/LanguageContext"
import { locale } from "@/infrastructure/content/en"
import { ThemeProvider } from "@/presentation/contexts/ThemeContext"
import { PRERENDERED_PAGES } from "@/presentation/router/indexable"
import { LivingTerminal } from "./LivingTerminal"

function setup() {
  const router = createMemoryRouter([
    { path: "*", element: <LivingTerminal /> },
  ])
  render(
    <ThemeProvider>
      <LanguageProvider locale={locale}>
        <RouterProvider router={router} />
      </LanguageProvider>
    </ThemeProvider>
  )
  const input = screen.getByRole("textbox")
  const output = screen.getByRole("log")
  const run = (command: string) => userEvent.type(input, `${command}{Enter}`)
  return { router, input, output, run }
}

describe("terminal", () => {
  it("answers whoami", async () => {
    const { output, run } = setup()
    await run("whoami")
    expect(output).toHaveTextContent("Lucas Pedro da Hora")
  })

  it("lists its commands, also through an alias", async () => {
    const { output, run } = setup()
    await run("?")
    expect(output).toHaveTextContent("whoami")
    expect(output).toHaveTextContent("contact")
  })

  it("reports an unknown command", async () => {
    const { output, run } = setup()
    await run("nope")
    expect(output).toHaveTextContent("nope: command not found")
  })

  it("navigates to a page", async () => {
    const { router, run } = setup()
    await run("cv")
    await expect.poll(() => router.state.location.pathname).toBe("/cv")
  })

  it("shows who this is before anything is typed", () => {
    const { output } = setup()
    expect(output).toHaveTextContent("$ whoami")
    expect(output).toHaveTextContent("Lucas Pedro da Hora")
  })

  it("finishes typing the status on the first key press", async () => {
    const { input, output } = setup()
    await userEvent.type(input, "x")
    expect(output).toHaveTextContent("$ deploy --status")
    // The count on its own line: a commit hash may hold any digits.
    expect(output).toHaveTextContent(new RegExp(`\\s${PRERENDERED_PAGES}\\s`))
    expect(screen.queryByTestId("terminal-typing")).not.toBeInTheDocument()
  })

  it("clears the screen", async () => {
    const { output, run } = setup()
    await run("whoami")
    await run("clear")
    expect(output).toBeEmptyDOMElement()
  })

  it("recalls history with the arrows", async () => {
    const { input, run } = setup()
    await run("whoami")
    await userEvent.type(input, "{ArrowUp}")
    expect(input).toHaveValue("whoami")
    await userEvent.type(input, "{ArrowDown}")
    expect(input).toHaveValue("")
  })
})
